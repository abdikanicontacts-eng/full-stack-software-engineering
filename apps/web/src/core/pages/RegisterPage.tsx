
function RegisterPage() {
  return (
    <div>
      <h1>Create Account</h1>

      <form>
        <div>
          <label>Full Name</label>
          <input type="text" placeholder="Enter your full name" />
        </div>

        <div>
          <label>Email</label>
          <input type="email" placeholder="Enter your email" />
        </div>

        <div>
          <label>Password</label>
          <input type="password" placeholder="Create a password" />
        </div>

        <button type="submit">Register</button>
      </form>
    </div>
  )
}

export default RegisterPage
