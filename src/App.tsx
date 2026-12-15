//import AppErrorBoundary from './components/AppErrorBoundary'
//import HomePage from './pages/HomePage'
//import GenresPage from './pages/GenresPage'


//function App() {
  //return (
    //<AppErrorBoundary>
      //<GenresPage />
   // </AppErrorBoundary>
  //)
//}

//export default App

import { useState } from "react";
import AppErrorBoundary from "./components/AppErrorBoundary";
import SignInTestPage from "./pages/SignInPage";
import UserProfilePage from "./pages/UserProfilePage";




function App() {
    const [token, setToken] = useState<string | null>(null);



    return (
        <AppErrorBoundary>
            {token === null ? (
                <SignInTestPage onLogin={setToken} />
            ) : (
                <UserProfilePage token={token} />
            )}
        </AppErrorBoundary>
    );
}

export default App;
