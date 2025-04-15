import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import Navigation from "./components/Navigation";
import Profile from "./module/Profile";
import Home from "./module/Home";
import Stream from "./module/Stream";

function App() {
  return (
    <BrowserRouter>
      <div className="App">
        <header className="App-header">
          <Navigation />
        </header>
        <main>
          <Routes>
            <Route path="/profile" element={<Profile />} />
            <Route path="/stream" element={<Stream />} />
            <Route path="/" element={<Home />} />
            <Route path="*" element={<div>Page not found</div>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
