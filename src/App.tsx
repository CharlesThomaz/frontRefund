import { Routes } from "./routes/Index"

import { AuthProvider } from "./contexts/AuthContext"


export function App() {
  return (

    <AuthProvider>
      <Routes />
    </AuthProvider>


  )
}