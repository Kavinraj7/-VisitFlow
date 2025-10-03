export const Auth = {
  saveToken(token) {
    localStorage.setItem('token', token)
  },
  setRole(role) {
    localStorage.setItem('role', role)
  },
  getRole() {
    return localStorage.getItem('role')
  },
  getLoginStatus() {
    return !!localStorage.getItem('token')
  },
  getToken() {
    return localStorage.getItem('token')
  },
  logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
  },
  saveUserId(userid) {
    localStorage.setItem('userId', userid)
  },
}
