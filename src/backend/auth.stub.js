/**
 * GoalQuest Portal — Auth Abstraction Layer
 * Microsoft Entra ID (Azure AD) via OAuth 2.0 / OIDC
 */

const Auth = {
  // ── Supabase + Azure ──────────────────────────────────────────────────────
  async signInWithMicrosoftSupabase() {
    // await supabase.auth.signInWithOAuth({
    //   provider: 'azure',
    //   options: {
    //     scopes: 'email profile openid User.Read',
    //     redirectTo: window.location.origin
    //   }
    // })
    console.log('[Auth:Supabase] Microsoft SSO initiated')
  },

  // ── Firebase + Microsoft ──────────────────────────────────────────────────
  async signInWithMicrosoftFirebase() {
    // const provider = new OAuthProvider('microsoft.com')
    // provider.setCustomParameters({ tenant: 'atomquest.onmicrosoft.com' })
    // const result = await signInWithPopup(auth, provider)
    // const user = result.user
    console.log('[Auth:Firebase] Microsoft SSO initiated')
  },

  // ── Appwrite + Microsoft ──────────────────────────────────────────────────
  async signInWithMicrosoftAppwrite() {
    // account.createOAuth2Session(
    //   'microsoft',
    //   `${window.location.origin}/auth/success`,
    //   `${window.location.origin}/auth/failure`
    // )
    console.log('[Auth:Appwrite] Microsoft SSO initiated')
  },

  // ── Entra ID Graph API — Org Hierarchy Sync ────────────────────────────────
  async syncOrgHierarchy(accessToken) {
    // const res = await fetch('https://graph.microsoft.com/v1.0/users?$select=id,displayName,mail,jobTitle,department,manager', {
    //   headers: { Authorization: `Bearer ${accessToken}` }
    // })
    // const { value: users } = await res.json()
    // Upsert into users table with manager_id derived from manager attribute
    console.log('[Auth] Org hierarchy sync from Entra ID')
  },

  // ── Entra ID Group → Role Mapping ─────────────────────────────────────────
  async mapGroupsToRoles(userId, accessToken) {
    // const res = await fetch(`https://graph.microsoft.com/v1.0/users/${userId}/memberOf`, {
    //   headers: { Authorization: `Bearer ${accessToken}` }
    // })
    // const { value: groups } = await res.json()
    // const groupMap = {
    //   'goalquest-admins':   'admin',
    //   'goalquest-managers': 'manager',
    //   'goalquest-employees':'employee'
    // }
    // return groupMap[groups.find(g => groupMap[g.displayName])?.displayName] || 'employee'
    console.log('[Auth] Group → Role mapping from Azure AD groups')
    return 'employee'
  },

  async signOut() {
    // await supabase.auth.signOut()          // Supabase
    // await firebaseAuth.signOut()           // Firebase
    // await account.deleteSession('current') // Appwrite
    console.log('[Auth] Signed out')
  }
}

export default Auth
