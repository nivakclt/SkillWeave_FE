
import { useNavigate } from 'react-router-dom'
import { Home, ArrowLeft, Compass } from 'lucide-react'

function PageNotFound() {
  const navigate = useNavigate()

  return (
    <>
      <style>{`
        .not-found-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          background: #f7f9ff;
          font-family: 'Plus Jakarta Sans', sans-serif;
          overflow: hidden;
        }

        .not-found-content {
          width: 100%;
          max-width: 620px;
          text-align: center;
          position: relative;
        }

        .not-found-illustration {
          position: relative;
          width: 300px;
          height: 220px;
          margin: 0 auto 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .not-found-number {
          position: relative;
          z-index: 2;
          font-size: 145px;
          font-weight: 700;
          letter-spacing: -12px;
          line-height: 1;
          color: #dce7ff;
        }

        .not-found-number span {
          color: #2563eb;
        }

        .not-found-circle {
          position: absolute;
          border-radius: 50%;
          border: 1px solid #c9d9ff;
        }

        .circle-one {
          width: 190px;
          height: 190px;
          top: 5px;
          left: 55px;
        }

        .circle-two {
          width: 245px;
          height: 245px;
          top: -22px;
          left: 27px;
          border-style: dashed;
          opacity: 0.6;
        }

        .not-found-icon {
          position: absolute;
          z-index: 3;
          right: 28px;
          bottom: 24px;
          width: 58px;
          height: 58px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          background: #2563eb;
          border: 5px solid #f7f9ff;
          border-radius: 50%;
          box-shadow: 0 8px 22px rgba(37, 99, 235, 0.25);
        }

        .not-found-label {
          display: inline-block;
          margin-bottom: 14px;
          padding: 7px 15px;
          color: #2563eb;
          background: #eaf0ff;
          border-radius: 30px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .not-found-content h1 {
          margin: 0 0 16px;
          color: #172554;
          font-size: clamp(30px, 5vw, 42px);
          font-weight: 700;
          letter-spacing: -1.5px;
        }

        .not-found-content h1 span {
          color: #2563eb;
        }

        .not-found-content p {
          max-width: 470px;
          margin: 0 auto;
          color: #64748b;
          font-size: 14px;
          line-height: 1.9;
        }

        .not-found-actions {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          margin-top: 30px;
        }

        .not-found-actions button {
          min-height: 48px;
          padding: 0 22px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border-radius: 10px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .not-found-home {
          color: #ffffff;
          background: #2563eb;
          border: 1px solid #2563eb;
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.18);
        }

        .not-found-home:hover {
          background: #1d4ed8;
          transform: translateY(-2px);
        }

        .not-found-back {
          color: #334155;
          background: #ffffff;
          border: 1px solid #dbe3f0;
        }

        .not-found-back:hover {
          border-color: #2563eb;
          color: #2563eb;
        }

        .not-found-footer {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          margin-top: 65px;
          color: #94a3b8;
          font-size: 11px;
        }

        .not-found-footer span:first-child {
          color: #2563eb;
          font-weight: 700;
          font-size: 13px;
        }

        @media (max-width: 480px) {
          .not-found-illustration {
            transform: scale(0.85);
            margin-bottom: 0;
          }

          .not-found-actions {
            flex-direction: column;
          }

          .not-found-actions button {
            width: 100%;
            max-width: 230px;
          }

          .not-found-footer {
            margin-top: 45px;
            flex-direction: column;
            gap: 5px;
          }
        }
      `}</style>

      <main className="not-found-page">
        <div className="not-found-content">

          <div className="not-found-illustration">
            <div className="not-found-circle circle-one"></div>
            <div className="not-found-circle circle-two"></div>

            <div className="not-found-number">
              4<span>0</span>4
            </div>

            <div className="not-found-icon">
              <Compass size={30} strokeWidth={1.5} />
            </div>
          </div>

          <span className="not-found-label">
            ERROR 404
          </span>

          <h1>
            Oops! Page not <span>found.</span>
          </h1>

          <p>
            Looks like you've wandered off the learning path.
            The page you're looking for doesn't exist or may
            have been moved.
          </p>

          <div className="not-found-actions">
            <button
              className="not-found-home"
              onClick={() => navigate('/')}
            >
              <Home size={18} />
              Back to Home
            </button>

            <button
              className="not-found-back"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={18} />
              Go Back
            </button>
          </div>

          <div className="not-found-footer">
            <span>SkillWeave</span>
            <span>Learn smarter. Grow further.</span>
          </div>

        </div>
      </main>
    </>
  )
}

export default PageNotFound
