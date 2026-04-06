import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const limit = req.nextUrl.searchParams.get('limit') || '20';
    
    const posts = await prisma.post.findMany({
      take: parseInt(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { username: true, avatar: true } },
        _count: { select: { likes: true, comments: true } }
      }
    });

    const formattedPosts = posts.map(post => ({
      ...post,
      likes: post._count.likes,
      comments: post._count.comments
    }));

    return NextResponse.json(formattedPosts);
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to fetch posts' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { content, image, authorId } = await req.json();

    const post = await prisma.post.create({
      data: {
        content,
        image,
        authorId
      },
      include: {
        author: { select: { username: true, avatar: true } }
      }
    });

    return NextResponse.json(post, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to create post' },
      { status: 500 }
    );
  }
}
