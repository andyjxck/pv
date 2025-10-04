import sql from "@/app/api/utils/sql";

export async function GET() {
  try {
    const result = await sql`SELECT get_next_user_id() as next_id`;
    const nextUserId = result[0].next_id;
    
    return Response.json({ 
      success: true, 
      nextUserId 
    });
  } catch (error) {
    console.error('Error getting next user ID:', error);
    return Response.json(
      { success: false, error: 'Failed to get next user ID' },
      { status: 500 }
    );
  }
}