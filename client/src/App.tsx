import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { CartProvider } from "./contexts/CartContext";
import { ChatProvider } from "./contexts/ChatContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Contact from "./pages/Contact";
import ContactSuccess from "./pages/ContactSuccess";
import About from "./pages/About";
import Estore from "./pages/Estore";
import WorldMap from "./components/WorldMap";
import "@fortawesome/fontawesome-free/css/all.min.css";
import BuyerInquiryForm from "./components/BuyerInquiryForm";
import ManufacturerInquiryForm from "./components/ManufacturerInquiryForm";
import StatsCounter from "../src/components/StatsCounter"
import VideoSection from "./components/VideoSection";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from 'react'
import './App.css'
import Solutions from "./pages/Solutions";
import GlobalServices from "./components/GlobalServices";
import ChatDrawer from "./components/chatbot/ChatDrawer";

function App() {
  const queryClient = new QueryClient();
  const [showChat, setShowChat] = useState(false)

  return (
    <>
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <ChatProvider>
          {/* Remove TooltipProvider if you don't need it */}
          <Router basename="/">
            <ScrollToTop />
            <div className="min-h-screen flex flex-col bg-white">
              <Header />
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/services" element={<Services />} />
                  <Route path="/GlobalServices" element={<GlobalServices />} />
                  <Route path="/solutions" element={<Solutions />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/StatsCounter" element={<StatsCounter end={undefined} />} />
                  <Route path="/contact-success" element={<ContactSuccess />} />
                  <Route path="/estore" element={<Estore />} />
                  <Route path="/worldmap" element={<WorldMap />} />
                  <Route path="/videosection" element={<VideoSection />} />
                  <Route path="/buyer-inquiry" element={<BuyerInquiryForm />} />
                  <Route path="/manufacturer-inquiry" element={<ManufacturerInquiryForm />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </Router>
          
          <button 
            className="chatbot-button" 
            onClick={() => setShowChat(true)}
            aria-label="Open chat"
          >
            💬
          </button>
          
          {/* Chat Interface */}
          <ChatDrawer open={showChat} onOpenChange={setShowChat} />
        </ChatProvider>
      </CartProvider>
    </QueryClientProvider>
    </>
  );
}

export default App;