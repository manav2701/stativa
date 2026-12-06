import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { currentUser } from '@/lib/session';

const MAX_BYTES = 150 * 1024 * 1024;

// Issues a short-lived token that lets the signed-in customer's browser upload one file straight to storage.
// The file never passes through this server, so there is no size limit from the platform's request body.
export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: 'Sign in first.' }, { status: 401 });

  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return Response.json({ error: 'Bad request.' }, { status: 400 });
  }

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        // a customer may only write under their own folder
        if (!pathname.startsWith(`${user.id}/`) || pathname.includes('..')) throw new Error('Not allowed.');
        return {
          allowedContentTypes: ['video/mp4', 'video/quicktime', 'video/webm', 'image/jpeg', 'image/webp'],
          maximumSizeInBytes: MAX_BYTES,
          addRandomSuffix: true,
          tokenPayload: user.id,
        };
      },
      onUploadCompleted: async () => {
        // the customer saves the widget with the returned address; nothing to record here
      },
    });
    return Response.json(result);
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : 'Upload failed.' }, { status: 400 });
  }
}
