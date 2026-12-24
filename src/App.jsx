import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Footer from '../src/components/footer/Footer';
import Header from './components/header';
import Home from '../src/pages/home';
import ScrollToTop from './components/ScrollToTop';
import PageTitle from './components/PageTitle';
import AsciiBackground from './components/AsciiBackground';
import { preloadAllData } from './api';

// Each page is downloaded only when it is first visited
const Gsoc = lazy(() => import('./pages/gsoc'));
const Teams = lazy(() => import('./pages/teams'));
const Compete = lazy(() => import('./pages/compete'));
const Events = lazy(() => import('./pages/events'));
const Resources = lazy(() => import('./pages/resources'));
const Contact = lazy(() => import('./pages/contact'));
const Alumni = lazy(() => import('./pages/alumni'));
const Blog = lazy(() => import('./pages/blog'));
const BlogPost = lazy(() => import('./pages/blog-post'));
const NotFound = lazy(() => import('./pages/not-found'));

const PageLoading = () => (
    <div className="min-h-screen flex items-center justify-center text-white/50 font-mono">Loading...</div>
);

function App() {
    useEffect(() => {
        // Fetch in the background; pages show as soon as their own data arrives
        preloadAllData();
    }, []);

    return (
        <>
            <AsciiBackground />
            <Router>
                <ScrollToTop />
                <PageTitle />
                <Header />
                <div className="main-content">
                    <Suspense fallback={<PageLoading />}>
                        <Routes>
                            <Route path="/home" element={<Home />} />
                            <Route path="/" element={<Home />} />
                            <Route path="/gsoc" element={<Gsoc />} />
                            <Route path="/teams" element={<Teams />} />
                            <Route path="/compete" element={<Compete />} />
                            <Route path="/events" element={<Events />} />
                            <Route path="/resources" element={<Resources />} />
                            <Route path="/contact" element={<Contact />} />
                            <Route path="/alumni" element={<Alumni />} />
                            <Route path="/blog" element={<Blog />} />
                            <Route path="/blog/:slug" element={<BlogPost />} />
                            <Route path="*" element={<NotFound />} />
                        </Routes>
                    </Suspense>
                </div>
                <Footer />
            </Router>
        </>
    );
}

export default App;
