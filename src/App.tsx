import { ImageUpload } from "./components/upload/ImageUpload";

function App() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl">
        <ImageUpload />
      </div>
    </div>
  );
}

export default App;
