const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const connectMongo = require('./database/mongo');
const Post = require('./models/Post');

const swaggerUi = require('swagger-ui-express');
const redoc = require('redoc-express');
const swaggerSpec = require('./docs/swagger');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Teacher = require('./models/Teacher');
const Student = require('./models/Student');

const app = express();
const PORT = 3000;

const JWT_SECRET = process.env.JWT_SECRET || 'challenge-fase4-secret';

const DEFAULT_TEACHER = {
    name: 'Professor',
    email: 'professor@fiap.com',
    password: '123456',
    subject: 'Full Stack Development'
};

function getPagination(req) {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
    const skip = (page - 1) * limit;

    return { page, limit, skip };
}

function sanitizeTeacher(teacher) {
    const teacherObject = teacher.toObject ? teacher.toObject() : teacher;
    delete teacherObject.password;
    return teacherObject;
}

async function seedDefaultTeacher() {
    const existingTeacher = await Teacher.findOne({
        email: DEFAULT_TEACHER.email
    });

    if (existingTeacher) return;

    const hashedPassword = await bcrypt.hash(DEFAULT_TEACHER.password, 10);

    await Teacher.create({
        name: DEFAULT_TEACHER.name,
        email: DEFAULT_TEACHER.email,
        subject: DEFAULT_TEACHER.subject,
        password: hashedPassword
    });

    console.log('Professor padrão criado para login mobile.');
}

function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Token não informado' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch {
        return res.status(401).json({ message: 'Token inválido ou expirado' });
    }
}

function requireProfessor(req, res, next) {
    if (req.user?.role !== 'professor') {
        return res.status(403).json({
            message: 'Acesso permitido apenas para professores'
        });
    }

    next();
}

// MIDDLEWARES
app.use((req, res, next) => {
    console.log(`Método: ${req.method} - URL: ${req.url} !`);
    next();
});

app.disable('etag');

app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

app.use(cors());

app.use(bodyParser.json());

// ROTAS DOCS
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/redoc', redoc({ title: 'Blog API Docs', specUrl: '/docs-json', }));
app.get('/docs-json', (req, res) => res.json(swaggerSpec));

// ROTAS AUTH
app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Campos obrigatórios: email, password'
            });
        }

        const teacher = await Teacher.findOne({
            email: email.trim().toLowerCase()
        });

        if (!teacher) {
            return res.status(401).json({ message: 'Credenciais inválidas' });
        }

        const passwordMatches = await bcrypt.compare(password, teacher.password);

        if (!passwordMatches) {
            return res.status(401).json({ message: 'Credenciais inválidas' });
        }

        const token = jwt.sign(
            {
                id: teacher._id,
                name: teacher.name,
                email: teacher.email,
                role: teacher.role
            },
            JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            token,
            user: sanitizeTeacher(teacher)
        });
    } catch {
        res.status(500).json({ message: 'Erro ao realizar login' });
    }
});

// ROTAS TEACHERS
app.get('/teachers', authenticate, requireProfessor, async (req, res) => {
    try {
        const { page, limit, skip } = getPagination(req);

        const [teachers, total] = await Promise.all([
            Teacher.find()
                .select('-password')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Teacher.countDocuments()
        ]);

        res.json({
            data: teachers,
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        });
    } catch {
        res.status(500).json({ message: 'Erro ao buscar professores' });
    }
});

app.get('/teachers/:id', authenticate, requireProfessor, async (req, res) => {
    try {
        const teacher = await Teacher.findById(req.params.id).select('-password');

        if (!teacher) {
            return res.status(404).json({ message: 'Professor não encontrado' });
        }

        res.json(teacher);
    } catch {
        res.status(400).json({ message: 'ID inválido' });
    }
});

app.post('/teachers', authenticate, requireProfessor, async (req, res) => {
    try {
        const { name, email, subject, password } = req.body;

        if (!name || !email || !subject || !password) {
            return res.status(400).json({
                message: 'Campos obrigatórios: name, email, subject, password'
            });
        }

        const existingTeacher = await Teacher.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingTeacher) {
            return res.status(409).json({ message: 'E-mail já cadastrado' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const teacher = await Teacher.create({
            name,
            email,
            subject,
            password: hashedPassword
        });

        res.status(201).json(sanitizeTeacher(teacher));
    } catch {
        res.status(500).json({ message: 'Erro ao criar professor' });
    }
});

app.put('/teachers/:id', authenticate, requireProfessor, async (req, res) => {
    try {
        const { name, email, subject, password } = req.body;

        const updateData = {};

        if (name) updateData.name = name;
        if (email) updateData.email = email.trim().toLowerCase();
        if (subject) updateData.subject = subject;
        if (password) updateData.password = await bcrypt.hash(password, 10);

        if (updateData.email) {
            const existingTeacher = await Teacher.findOne({
                email: updateData.email,
                _id: { $ne: req.params.id }
            });

            if (existingTeacher) {
                return res.status(409).json({ message: 'E-mail já cadastrado' });
            }
        }

        const teacher = await Teacher.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!teacher) {
            return res.status(404).json({ message: 'Professor não encontrado' });
        }

        res.json(sanitizeTeacher(teacher));
    } catch {
        res.status(400).json({ message: 'Erro ao atualizar professor' });
    }
});

app.delete('/teachers/:id', authenticate, requireProfessor, async (req, res) => {
    try {
        const teacher = await Teacher.findByIdAndDelete(req.params.id);

        if (!teacher) {
            return res.status(404).json({ message: 'Professor não encontrado' });
        }

        res.json({
            message: 'Professor removido com sucesso',
            teacher: sanitizeTeacher(teacher)
        });
    } catch {
        res.status(400).json({ message: 'Erro ao excluir professor' });
    }
});

// ROTAS STUDENTS
app.get('/students', authenticate, requireProfessor, async (req, res) => {
    try {
        const { page, limit, skip } = getPagination(req);

        const [students, total] = await Promise.all([
            Student.find()
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Student.countDocuments()
        ]);

        res.json({
            data: students,
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        });
    } catch {
        res.status(500).json({ message: 'Erro ao buscar alunos' });
    }
});

app.get('/students/:id', authenticate, requireProfessor, async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        res.json(student);
    } catch {
        res.status(400).json({ message: 'ID inválido' });
    }
});

app.post('/students', authenticate, requireProfessor, async (req, res) => {
    try {
        const { name, email, registration } = req.body;

        if (!name || !email || !registration) {
            return res.status(400).json({
                message: 'Campos obrigatórios: name, email, registration'
            });
        }

        const existingStudent = await Student.findOne({
            $or: [
                { email: email.trim().toLowerCase() },
                { registration: registration.trim() }
            ]
        });

        if (existingStudent) {
            return res.status(409).json({
                message: 'E-mail ou matrícula já cadastrados'
            });
        }

        const student = await Student.create({
            name,
            email,
            registration
        });

        res.status(201).json(student);
    } catch {
        res.status(500).json({ message: 'Erro ao criar aluno' });
    }
});

app.put('/students/:id', authenticate, requireProfessor, async (req, res) => {
    try {
        const { name, email, registration } = req.body;

        const updateData = {};

        if (name) updateData.name = name;
        if (email) updateData.email = email.trim().toLowerCase();
        if (registration) updateData.registration = registration.trim();

        if (updateData.email || updateData.registration) {
            const existingStudent = await Student.findOne({
                _id: { $ne: req.params.id },
                $or: [
                    ...(updateData.email ? [{ email: updateData.email }] : []),
                    ...(updateData.registration ? [{ registration: updateData.registration }] : [])
                ]
            });

            if (existingStudent) {
                return res.status(409).json({
                    message: 'E-mail ou matrícula já cadastrados'
                });
            }
        }

        const student = await Student.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        res.json(student);
    } catch {
        res.status(400).json({ message: 'Erro ao atualizar aluno' });
    }
});

app.delete('/students/:id', authenticate, requireProfessor, async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({ message: 'Aluno não encontrado' });
        }

        res.json({
            message: 'Aluno removido com sucesso',
            student
        });
    } catch {
        res.status(400).json({ message: 'Erro ao excluir aluno' });
    }
});

// ROTAS
// GET /posts
app.get('/posts', async (req, res) => {
    try {
        const posts = await Post.find().sort({ createdAt: -1 });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar posts' });
    }
});

// GET /posts/search?q='termo'
app.get('/posts/search', async (req, res) => {
    try {
        const { q } = req.query;

        if (!q || !q.trim()) {
            return res.status(400).json({ message: 'Query "q" é obrigatória' });
        }

        const resultados = await Post.find({
            $or: [
                { title: { $regex: q.trim(), $options: 'i' } },
                { content: { $regex: q.trim(), $options: 'i' } }
            ]
        });

        if (resultados.length === 0) {
            return res.status(404).json({
                message: `Nenhum post encontrado para o termo "${q}"`
            });
        }

        res.json(resultados);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar posts' });
    }
});

// GET /posts/:id
app.get('/posts/:id', async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post não encontrado' });
        }

        res.json(post);
    } catch {
        res.status(400).json({ message: 'ID inválido' });
    }
});

// POST /posts
app.post('/posts', async (req, res) => {
    try {
        const { title, content, author } = req.body;

        if (!title || !content || !author) {
            return res.status(400).json({
                message: 'Campos obrigatórios: title, content, author'
            });
        }

        const newPost = await Post.create({ title, content, author });
        res.status(201).json(newPost);
    } catch {
        res.status(500).json({ message: 'Erro ao criar post' });
    }
});

// PUT /posts/:id
app.put('/posts/:id', async (req, res) => {
    try {
        const updatedPost = await Post.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedPost) {
            return res.status(404).json({ message: 'Post não encontrado' });
        }

        res.json(updatedPost);
    } catch {
        res.status(400).json({ message: 'Erro ao atualizar post' });
    }
});

// DELETE /posts/:id
app.delete('/posts/:id', async (req, res) => {
    try {
        const deletedPost = await Post.findByIdAndDelete(req.params.id);

        if (!deletedPost) {
            return res.status(404).json({ message: 'Post não encontrado' });
        }

        res.json({
            message: 'Post removido com sucesso',
            post: deletedPost
        });
    } catch {
        res.status(400).json({ message: 'Erro ao excluir post' });
    }
});

// ERRO GLOBAL
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Algo quebrou! :(' });
});

// START SERVER (somente runtime real)
async function startServer() {
    await connectMongo(false);
    await seedDefaultTeacher();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

if (require.main === module) {
    startServer();
}

module.exports = app;
