export default function InfoPage() {
  return (
    <div className="page">
      <h1>ℹ️ About This Demo</h1>

      <p className="subtitle">
        A fully event-sourced shopping cart built with TypeScript
      </p>

      <div className="info-content">
        <section className="info-section">
          <h2>What Is This?</h2>
          <p>
            This is a <strong>live demo</strong> of an event-sourced shopping cart application.
            Whatever you do, like adding an item or ordering, is stored as an event. Your cart, the stock
            and the orders are made from these events. Look at them under Events and State Views.
          </p>
        </section>

        <section className="info-section">
          <h2>💾 BoundlessDB, the Event Store</h2>
          <p>
            <a href="https://boundlessdb.dev" target="_blank" rel="noopener noreferrer">BoundlessDB</a> is an event store for TypeScript without streams. What
            belongs together is said by <strong>keys</strong>, which come from the data of the events:
          </p>
          <div className="info-code">
            <ul>
              <li><code>cart</code> for everything that happens to one cart</li>
              <li><code>product</code> for the price and the stock of one product</li>
              <li>ItemAdded has <strong>both</strong>: it belongs to a cart and to a product</li>
            </ul>
          </div>
          <p>
            Ordering depends on the cart and on the stock of each product in it. If somebody else buys the last one
            at the same moment, it is decided again, and only one of the two gets it. Try it with the Webcam HD in
            two windows.
          </p>
        </section>

        <section className="info-section">
          <h2>🔀 Giraflow, the Event Model</h2>
          <p>
            The shop was designed with <a href="https://giraflow.dev" target="_blank" rel="noopener noreferrer">Giraflow</a>. The model is a JSON file next to the
            code. A test plays it through with the real code: every step of the timeline and every scenario. So both
            always say the same.
          </p>
          <p><a href="https://github.com/SBortz/understanding-eventsourcing-dotnet/tree/main/04-boundless-typescript/shopping.giraflow.json" target="_blank" rel="noopener noreferrer">The model</a>, <a href="https://github.com/SBortz/understanding-eventsourcing-dotnet/tree/main/04-boundless-typescript/test/model.test.ts" target="_blank" rel="noopener noreferrer">the test that plays it through</a></p>
        </section>

        <section className="info-section">
          <h2>🏗️ One Shop, Three Places to Run</h2>
          <div className="info-code">
            <ul>
              <li><strong>Vercel and Supabase:</strong> serverless functions, and PostgreSQL for the events</li>
              <li><strong>Node and SQLite:</strong> one process and one file, for a small shop or your own computer</li>
              <li><strong>Only the browser:</strong> without any server. If this page cannot reach one, it does that by itself</li>
            </ul>
          </div>
          <p>
            The commands and views are the same everywhere. The pages are made with React and Vite.
          </p>
        </section>

        <section className="info-section">
          <h2>📂 Source Code</h2>
          <p>
            <a href="https://github.com/SBortz/understanding-eventsourcing-dotnet/tree/main/04-boundless-typescript" target="_blank" rel="noopener noreferrer">
              🔗 GitHub: SBortz/understanding-eventsourcing-dotnet
            </a>
          </p>
          <p>
            The shopping cart is the example of the book "Understanding Eventsourcing" by Martin Dilger. This repository
            also has three implementations of it with .NET.
          </p>
        </section>

        <p style={{ fontSize: '0.8rem', opacity: 0.65 }}>A hobby project.</p>
      </div>
    </div>
  );
}
