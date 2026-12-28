import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import EventLog from './components/EventLog'
import OfficePage from './components/OfficePage'
import ShopPage from './components/ShopPage'
import { getCartId, startOver } from './cartId'
import { useShop } from './useShop'

const CODE = 'https://github.com/SBortz/understanding-eventsourcing-dotnet/tree/main/04-boundless-typescript'

export default function App() {
  const { seen, problem, run } = useShop()
  return (
    <>
      <header>
        <h1>The Shop</h1>
        <nav><NavLink to="/" end>Shop</NavLink><NavLink to="/office">Office</NavLink></nav>
        <div><a href="https://boundlessdb.dev/shop">About it</a><a href={CODE}>Code</a></div>
      </header>
      {problem && <p className="problem" role="alert">{problem}</p>}
      {seen ? (
        <main>
          <Routes>
            <Route path="/" element={<ShopPage seen={seen} run={run} />} />
            <Route path="/office" element={<OfficePage seen={seen} run={run} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <EventLog log={seen.log} cartId={getCartId()} />
        </main>
      ) : !problem && <p className="problem quiet">The shop opens …</p>}
      <footer>
        {seen?.isLocal && <p>This shop runs in your browser. There is no server, and nobody else sees your orders. <button className="link" onClick={startOver}>Start over</button></p>}
        <p>The example of the book “Understanding Eventsourcing” by Martin Dilger, made with <a href="https://boundlessdb.dev">BoundlessDB</a> and <a href="https://giraflow.dev">Giraflow</a>. A hobby project.</p>
      </footer>
    </>
  )
}
