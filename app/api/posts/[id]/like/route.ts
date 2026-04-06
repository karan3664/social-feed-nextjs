import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await req.json();
    const postId = parseInt(params.id);

    // Check if already liked
    const existing = await prisma.like.findUnique({
      where: {
        userId_postId: { userId, postId }
      }
    });

    if (existing) {
      // Unlike
      await prisma.like.delete({
        where: { id: existing.id }
      });
    } else {
      // Like
      await prisma.like.create({
        data: { userId, postId }
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to toggle like' },
      { status: 500 }
    );
  }
}
