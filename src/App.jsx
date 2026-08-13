import { useState } from 'react'
import './App.css'

function App() {
  const [mesaSeleccionada, setMesaSeleccionada] = useState(null)

  const mesas = Array.from({ length: 12 }, (_, i) => i + 1)

  const abrirMesa = (mesa) => {
    setMesaSeleccionada(mesa)
  }

  return (
    <div className="app">

      <header className="header">
        <div className="logo">
          <span className="logo-icon">🍔</span>
          <span className="logo-text">
            ENTRE<span>TERICO</span>
          </span>
        </div>
      </header>

      {!mesaSeleccionada ? (
        <main className="inicio">

          <h1>SELECCIONA UNA MESA</h1>

          <div className="mesas">
            {mesas.map((mesa) => (
              <button
                key={mesa}
                className="mesa"
                onClick={() => abrirMesa(mesa)}
              >
                <div className="silla">🪑</div>

                <div className="texto-mesa">
                  MESA
                </div>

                <div className="numero-mesa">
                  {mesa}
                </div>
              </button>
            ))}
          </div>

          <div className="tipos-pedido">

            <button className="para-llevar">
              <span className="tipo-icono">🛍️</span>

              <div className="tipo-texto">
                <strong>PARA LLEVAR</strong>
                <span>Haz tu pedido para retirar</span>
              </div>
            </button>

            <button className="delivery">
              <span className="tipo-icono">🛵</span>

              <div className="tipo-texto">
                <strong>DELIVERY</strong>
                <span>Te lo llevamos a tu casa</span>
              </div>
            </button>

          </div>

        </main>
      ) : (

        <main className="pedido">

          <div className="pedido-superior">

            <button
              className="volver"
              onClick={() => setMesaSeleccionada(null)}
            >
              ← VOLVER
            </button>

            <h1>
              🪑 MESA {mesaSeleccionada}
            </h1>

          </div>

          <div className="pedido-contenido">

            <section className="productos-panel">

              <h2>PRODUCTOS</h2>

              <button className="categoria activa">
                🍔
                <span>HAMBURGUESAS</span>
              </button>

              <button className="categoria">
                🌭
                <span>COMPLETOS</span>
              </button>

              <button className="categoria">
                🍟
                <span>PAPAS</span>
              </button>

              <button className="categoria">
                🥤
                <span>BEBIDAS</span>
              </button>

            </section>


            <section className="carrito">

              <h2>PEDIDO</h2>

              <div className="carrito-vacio">

                <div className="carrito-icono">
                  🛒
                </div>

                <p>
                  Aún no has agregado
                  <br />
                  productos
                </p>

              </div>

              <div className="total">

                <span>TOTAL</span>

                <strong>$0</strong>

              </div>

              <button className="enviar">
                🖨️ ENVIAR A COCINA
              </button>

              <button className="cobrar">
                💵 COBRAR
              </button>

            </section>

          </div>

        </main>

      )}

    </div>
  )
}

export default App