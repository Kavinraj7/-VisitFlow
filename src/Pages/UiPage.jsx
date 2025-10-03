import React from 'react'

export default function UiPage() {
  return (
    <div className="video-container">
      <video autoPlay muted loop className="background-video">
        <source src="/assets/3191573-uhd_3840_2160_25fps.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      <div className="overlay">
        <div className="content text-center text-white">
          <h1>Welcome to Our Medical Care</h1>
          <p>
            Providing top-notch medical care with a team of experienced doctors and state-of-the-art facilities.
          </p>
          {/* <Link to="/registration" className="btn btn-primary me-2">Register</Link>
          <Link to="/login" className="btn btn-secondary">Login</Link> */}
        </div>
      </div>
    </div>
  )
}
