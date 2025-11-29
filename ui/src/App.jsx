import { useState } from 'react'
// import MenuBar from './components/MenuBar.jsx'
import SideBar from './components/SideBar.jsx'
import CodeEditor from './components/CodeEditor.jsx'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <MenuBar/>
      <SideBar/>
      <CodeEditor/>
    </>
  )
}

export default App
