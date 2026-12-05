export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const { code, redirect_uri } = await request.json();

    // 1. Automatically get your Server ID from your invite code (EaJGvYf3Qy)
    const inviteRes = await fetch("https://discord.com");
    const inviteData = await inviteRes.json();
    const ro06ServerId = inviteData?.guild?.id;

    // 2. Exchange OAuth2 code for Access Token
    const tokenRes = await fetch("https://discord.com", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        code: code,
        redirect_uri: redirect_uri,
      }),
    });
    const tokenData = await tokenRes.json();

    if (!tokenData.access_token) {
      return new Response(JSON.stringify({ inServer: false, error: "Invalid token" }), { headers: corsHeaders });
    }

    // 3. Fetch User Profile
    const userRes = await fetch("https://discord.com", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const user = await userRes.json();

    // 4. Fetch User's Discord Servers
    const guildsRes = await fetch("https://discord.com", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const guilds = await guildsRes.json();

    // 5. Verify user is in the Ro06 server
    const inServer = Array.isArray(guilds) && guilds.some(g => g.id === ro06ServerId);

    return new Response(
      JSON.stringify({
        inServer,
        id: user.id,
        username: user.username,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  },
};
      
