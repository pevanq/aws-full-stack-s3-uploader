import { useState, useCallback } from "react";
import { useAuth } from "./components/AuthProvider";
import { LoginForm } from "./components/LoginForm";
import { Navbar } from "./components/Navbar";
import { FileUploader } from "./components/FileUploader";
import { FileList } from "./components/FileList";

function App() {
  const { isAuthenticated, isLoading } = useAuth();
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleUploadComplete = useCallback(() => {
    // Delay slightly to allow S3 consistency
    setTimeout(() => {
      setRefreshTrigger((prev) => prev + 1);
    }, 1000);
  }, []);

  if (isLoading) {
    return (
      <div className="app-loading">
        <div className="spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginForm />;
  }

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <div className="container">
          <FileUploader onUploadComplete={handleUploadComplete} />
          <FileList refreshTrigger={refreshTrigger} />
        </div>
      </main>
    </div>
  );
}

export default App;
