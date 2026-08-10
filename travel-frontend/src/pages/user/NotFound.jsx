import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'

function NotFound() {
    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />
            <div className="flex flex-col items-center justify-center min-h-screen text-center px-6">
                <p className="text-9xl font-black text-slate-200 mb-4"
                   style={{fontFamily:'Poppins'}}>
                    404
                </p>
                <h1 className="text-3xl font-black text-slate-900 mb-4"
                    style={{fontFamily:'Poppins'}}>
                    Page Not Found
                </h1>
                <p className="text-slate-400 mb-8 max-w-md">
                    The page you are looking for doesn't exist or has been moved.
                </p>
                <Link to="/"
                    className="bg-sky-500 hover:bg-sky-600 text-white px-10 py-4
                               rounded-xl font-bold uppercase tracking-wider text-sm
                               transition-all shadow-lg shadow-sky-500/30">
                    Go Back Home
                </Link>
            </div>
            <Footer />
        </div>
    )
}

export default NotFound