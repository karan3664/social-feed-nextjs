'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface Post {
  id: number;
  content: string;
  image?: string;
  author: { username: string; avatar?: string };
  createdAt: string;
  likes: number;
  comments: number;
}

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [newPost, setNewPost] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/posts?limit=20');
      setPosts(res.data);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    }
    setLoading(false);
  };

  const createPost = async () => {
    if (!newPost.trim()) return;

    try {
      const res = await axios.post('/api/posts', { content: newPost });
      setPosts([res.data, ...posts]);
      setNewPost('');
    } catch (err) {
      console.error('Failed to create post:', err);
    }
  };

  const likePost = async (postId: number) => {
    try {
      await axios.post(`/api/posts/${postId}/like`);
      fetchPosts(); // Refresh posts
    } catch (err) {
      console.error('Failed to like post:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Social Feed</h1>
        </div>

        {/* Create Post */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="What's on your mind?"
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
          />
          <button
            onClick={createPost}
            className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Post
          </button>
        </div>

        {/* Feed */}
        {loading ? (
          <div className="text-center py-8">Loading...</div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <article key={post.id} className="bg-white rounded-lg shadow p-6">
                {/* Author */}
                <div className="flex items-center mb-4">
                  {post.author.avatar && (
                    <img
                      src={post.author.avatar}
                      alt={post.author.username}
                      className="w-10 h-10 rounded-full mr-3"
                    />
                  )}
                  <div>
                    <p className="font-semibold">{post.author.username}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Content */}
                <p className="text-gray-800 mb-4">{post.content}</p>
                {post.image && (
                  <img
                    src={post.image}
                    alt="Post content"
                    className="w-full rounded-lg mb-4"
                  />
                )}

                {/* Actions */}
                <div className="flex gap-4 text-sm text-gray-600">
                  <button
                    onClick={() => likePost(post.id)}
                    className="hover:text-blue-600"
                  >
                    👍 {post.likes} Likes
                  </button>
                  <button className="hover:text-blue-600">
                    💬 {post.comments} Comments
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
