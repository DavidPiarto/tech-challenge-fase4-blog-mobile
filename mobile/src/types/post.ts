export type Post = {
    _id?: string;
    id?: string;
    title: string;
    content: string;
    author: string;
    createdAt?: string;
    updatedAt?: string;
};

export function getPostId(post: Post) {
    return post._id ?? post.id ?? '';
}