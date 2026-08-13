import { useEffect, useState } from "react";
import "./App.css";

const productosIniciales = [
  {
    id: 1,
    nombre: "Completo Italiano",
    precio: 3500,
    categoria: "Completos",
    ingredientes: ["Pan", "Vienesa", "Palta", "Tomate", "Mayonesa"],
    extras: ["Ketchup", "Mostaza", "Ají"],
  },
  {
    id: 2,
    nombre: "Hamburguesa Clásica",
    precio: 5500,
    categoria: "Hamburguesas",
    ingredientes: ["Pan", "Carne", "Lechuga", "Tomate", "Mayonesa"],
    extras: ["Ketchup", "Mostaza", "Queso"],
  },
  {
    id: 3,
    nombre: "Coca-Cola",
    precio: 2000,
    categoria: "Bebidas",
    ingredientes: [],
    extras: [],
  },
  {
    id: 4,
    nombre: "Sprite",
    precio: 2000,
    categoria: "Bebidas",
    ingredientes: [],
    extras: [],
  },
];

const mesasIniciales = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  nombreOriginal: `Mesa ${i + 1}`,
  nombre: `Mesa ${i + 1}`,
  pedido: [],
}));

const diasSemana = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

const crearPromoVacia = () => ({
  nombre: "",
  precio: "",
  items: [],
  dias: [...diasSemana],
  horaInicio: "",
  horaFin: "",
  activa: true,
});

function App() {
  const [productos, setProductos] = useState(() => {
    const guardados = localStorage.getItem("entreterico_productos");
    return guardados ? JSON.parse(guardados) : productosIniciales;
  });

  const [mesas, setMesas] = useState(() => {
    const guardadas = localStorage.getItem("entreterico_mesas");
    return guardadas ? JSON.parse(guardadas) : mesasIniciales;
  });

  const [promociones, setPromociones] = useState(() => {
    const guardadas = localStorage.getItem("entreterico_promociones");
    return guardadas ? JSON.parse(guardadas) : [];
  });

  const [mesaActiva, setMesaActiva] = useState(null);

  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [ingredientesActivos, setIngredientesActivos] = useState([]);
  const [extrasActivos, setExtrasActivos] = useState([]);
  const [observacion, setObservacion] = useState("");

  const [mostrarProductos, setMostrarProductos] = useState(false);
  const [mostrarNuevoProducto, setMostrarNuevoProducto] = useState(false);
  const [productoEditando, setProductoEditando] = useState(null);

  const [mostrarRenombrar, setMostrarRenombrar] = useState(false);
  const [nombreMesa, setNombreMesa] = useState("");

  const [mostrarAdministrarMesas, setMostrarAdministrarMesas] = useState(false);
  const [nombreNuevaMesa, setNombreNuevaMesa] = useState("");
  const [mesaEditando, setMesaEditando] = useState(null);
  const [nombreMesaEditando, setNombreMesaEditando] = useState("");

  const [mostrarPromociones, setMostrarPromociones] = useState(false);
  const [mostrarNuevaPromo, setMostrarNuevaPromo] = useState(false);
  const [promoEditando, setPromoEditando] = useState(null);
  const [nuevaPromo, setNuevaPromo] = useState(crearPromoVacia());

  const [promoSeleccionada, setPromoSeleccionada] = useState(null);
  const [pasoPromo, setPasoPromo] = useState(0);
  const [itemsPromoPersonalizados, setItemsPromoPersonalizados] = useState([]);

  useEffect(() => {
    localStorage.setItem(
      "entreterico_productos",
      JSON.stringify(productos)
    );
  }, [productos]);

  useEffect(() => {
    localStorage.setItem(
      "entreterico_mesas",
      JSON.stringify(mesas)
    );
  }, [mesas]);

  useEffect(() => {
    localStorage.setItem(
      "entreterico_promociones",
      JSON.stringify(promociones)
    );
  }, [promociones]);

  const mesaActual = mesas.find(
    (mesa) => mesa.id === mesaActiva
  );

  const totalPedido = (pedido = []) =>
    pedido.reduce(
      (total, item) =>
        total + item.precio * item.cantidad,
      0
    );

  const abrirMesa = (mesa) => {
    setMesaActiva(mesa.id);
  };

  const abrirProducto = (producto) => {
    setProductoSeleccionado(producto);
    setIngredientesActivos([...producto.ingredientes]);
    setExtrasActivos([]);
    setObservacion("");
  };

  const agregarAlPedido = () => {
    if (!productoSeleccionado || !mesaActiva) return;

    const item = {
      id: Date.now(),
      tipo: "producto",
      productoId: productoSeleccionado.id,
      nombre: productoSeleccionado.nombre,
      precio: Number(productoSeleccionado.precio),
      ingredientesQuitados:
        productoSeleccionado.ingredientes.filter(
          (ingrediente) =>
            !ingredientesActivos.includes(ingrediente)
        ),
      extras: extrasActivos,
      observacion,
      cantidad: 1,
    };

    setMesas((actuales) =>
      actuales.map((mesa) =>
        mesa.id === mesaActiva
          ? {
              ...mesa,
              pedido: [...mesa.pedido, item],
            }
          : mesa
      )
    );

    setProductoSeleccionado(null);
  };

  const cambiarCantidad = (itemId, cambio) => {
    setMesas((actuales) =>
      actuales.map((mesa) => {
        if (mesa.id !== mesaActiva) return mesa;

        const pedidoActualizado = mesa.pedido
          .map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  cantidad: item.cantidad + cambio,
                }
              : item
          )
          .filter((item) => item.cantidad > 0);

        return {
          ...mesa,
          pedido: pedidoActualizado,
        };
      })
    );
  };

  const eliminarItem = (itemId) => {
    setMesas((actuales) =>
      actuales.map((mesa) =>
        mesa.id === mesaActiva
          ? {
              ...mesa,
              pedido: mesa.pedido.filter(
                (item) => item.id !== itemId
              ),
            }
          : mesa
      )
    );
  };

  const guardarNombreMesa = () => {
    if (!nombreMesa.trim()) return;

    setMesas((actuales) =>
      actuales.map((mesa) =>
        mesa.id === mesaActiva
          ? {
              ...mesa,
              nombre: nombreMesa.trim(),
            }
          : mesa
      )
    );

    setMostrarRenombrar(false);
  };

  const agregarMesa = () => {
    const nombre = nombreNuevaMesa.trim();
    const nuevoId = mesas.length > 0
      ? Math.max(...mesas.map((mesa) => Number(mesa.id))) + 1
      : 1;

    setMesas((actuales) => [
      ...actuales,
      {
        id: nuevoId,
        nombreOriginal: nombre || `Mesa ${nuevoId}`,
        nombre: nombre || `Mesa ${nuevoId}`,
        pedido: [],
      },
    ]);
    setNombreNuevaMesa("");
  };

  const iniciarEdicionMesa = (mesa) => {
    setMesaEditando(mesa.id);
    setNombreMesaEditando(mesa.nombreOriginal);
  };

  const guardarEdicionMesa = () => {
    const nuevoNombre = nombreMesaEditando.trim();
    if (!nuevoNombre) {
      alert("Ingresa un nombre para la mesa.");
      return;
    }

    setMesas((actuales) =>
      actuales.map((mesa) => {
        if (mesa.id !== mesaEditando) return mesa;
        const nombreTemporal = mesa.nombre !== mesa.nombreOriginal;
        return {
          ...mesa,
          nombreOriginal: nuevoNombre,
          nombre: nombreTemporal ? mesa.nombre : nuevoNombre,
        };
      })
    );

    setMesaEditando(null);
    setNombreMesaEditando("");
  };

  const eliminarMesa = (id) => {
    const mesa = mesas.find((mesa) => mesa.id === id);
    if (!mesa) return;

    if (mesa.pedido.length > 0) {
      alert("No puedes eliminar esta mesa porque tiene un pedido activo. Primero debes cerrar la mesa.");
      return;
    }

    if (!window.confirm(`¿Seguro que quieres eliminar "${mesa.nombreOriginal}"?`)) {
      return;
    }

    if (mesaActiva === id) setMesaActiva(null);

    setMesas((actuales) =>
      actuales.filter((mesa) => mesa.id !== id)
    );
  };

  const cerrarMesa = () => {
    if (!mesaActiva) return;

    const confirmar = window.confirm(
      "¿Cerrar esta mesa? Se eliminará el pedido y volverá a su nombre original."
    );

    if (!confirmar) return;

    setMesas((actuales) =>
      actuales.map((mesa) =>
        mesa.id === mesaActiva
          ? {
              ...mesa,
              nombre: mesa.nombreOriginal,
              pedido: [],
            }
          : mesa
      )
    );

    setMesaActiva(null);
  };

  const crearProducto = () => {
    if (
      !nuevoProducto.nombre.trim() ||
      !nuevoProducto.precio
    ) {
      alert("Ingresa al menos nombre y precio.");
      return;
    }

    const producto = {
      id: Date.now(),
      nombre: nuevoProducto.nombre.trim(),
      precio: Number(nuevoProducto.precio),
      categoria:
        nuevoProducto.categoria.trim() || "Otros",
      ingredientes: nuevoProducto.ingredientes
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      extras: nuevoProducto.extras
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    };

    setProductos((actuales) => [
      ...actuales,
      producto,
    ]);

    setNuevoProducto({
      nombre: "",
      precio: "",
      categoria: "",
      ingredientes: "",
      extras: "",
    });

    setMostrarNuevoProducto(false);
  };

  const [nuevoProducto, setNuevoProducto] = useState({
    nombre: "",
    precio: "",
    categoria: "",
    ingredientes: "",
    extras: "",
  });

  const abrirEditarProducto = (producto) => {
    setProductoEditando({
      ...producto,
      ingredientesTexto:
        producto.ingredientes.join(", "),
      extrasTexto:
        producto.extras.join(", "),
    });
  };

  const guardarEdicionProducto = () => {
    if (
      !productoEditando.nombre.trim() ||
      !productoEditando.precio
    ) {
      alert("Ingresa al menos nombre y precio.");
      return;
    }

    const actualizado = {
      id: productoEditando.id,
      nombre: productoEditando.nombre.trim(),
      precio: Number(productoEditando.precio),
      categoria:
        productoEditando.categoria.trim() || "Otros",
      ingredientes:
        productoEditando.ingredientesTexto
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
      extras:
        productoEditando.extrasTexto
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
    };

    setProductos((actuales) =>
      actuales.map((producto) =>
        producto.id === actualizado.id
          ? actualizado
          : producto
      )
    );

    setProductoEditando(null);
  };

  const eliminarProducto = (id) => {
    const producto = productos.find(
      (producto) => producto.id === id
    );

    if (
      !window.confirm(
        `¿Seguro que quieres eliminar "${producto?.nombre}"?`
      )
    ) {
      return;
    }

    setProductos((actuales) =>
      actuales.filter(
        (producto) => producto.id !== id
      )
    );
  };

  const toggleDiaPromo = (dia, editando = false) => {
    const cambiar = (promo) => ({
      ...promo,
      dias: promo.dias.includes(dia)
        ? promo.dias.filter((d) => d !== dia)
        : [...promo.dias, dia],
    });

    if (editando) {
      setPromoEditando(cambiar);
    } else {
      setNuevaPromo(cambiar);
    }
  };

  const agregarItemPromo = (editando = false) => {
    const item = {
      id: Date.now(),
      tipo: "fijo",
      productoId: productos[0]?.id || "",
      opciones: productos.length
        ? [productos[0].id]
        : [],
      cantidad: 1,
    };

    if (editando) {
      setPromoEditando((promo) => ({
        ...promo,
        items: [...promo.items, item],
      }));
    } else {
      setNuevaPromo((promo) => ({
        ...promo,
        items: [...promo.items, item],
      }));
    }
  };

  const actualizarItemPromo = (
    itemId,
    campo,
    valor,
    editando = false
  ) => {
    const actualizar = (promo) => ({
      ...promo,
      items: promo.items.map((item) =>
        item.id === itemId
          ? { ...item, [campo]: valor }
          : item
      ),
    });

    if (editando) {
      setPromoEditando(actualizar);
    } else {
      setNuevaPromo(actualizar);
    }
  };

  const eliminarItemPromo = (
    itemId,
    editando = false
  ) => {
    const actualizar = (promo) => ({
      ...promo,
      items: promo.items.filter(
        (item) => item.id !== itemId
      ),
    });

    if (editando) {
      setPromoEditando(actualizar);
    } else {
      setNuevaPromo(actualizar);
    }
  };

  const toggleOpcionPromo = (
    itemId,
    productoId,
    editando = false
  ) => {
    const actualizar = (promo) => ({
      ...promo,
      items: promo.items.map((item) => {
        if (item.id !== itemId) return item;

        const opciones = item.opciones || [];

        return {
          ...item,
          opciones: opciones.includes(productoId)
            ? opciones.filter(
                (id) => id !== productoId
              )
            : [...opciones, productoId],
        };
      }),
    });

    if (editando) {
      setPromoEditando(actualizar);
    } else {
      setNuevaPromo(actualizar);
    }
  };

  const validarPromo = (promo) => {
    if (!promo.nombre.trim()) {
      alert("Ingresa un nombre para la promoción.");
      return false;
    }

    if (!promo.precio) {
      alert("Ingresa el precio de la promoción.");
      return false;
    }

    if (promo.items.length === 0) {
      alert("Agrega al menos un producto a la promoción.");
      return false;
    }

    for (const item of promo.items) {
      if (item.tipo === "fijo" && !item.productoId) {
        alert("Selecciona un producto.");
        return false;
      }

      if (
        item.tipo === "eleccion" &&
        (!item.opciones || item.opciones.length === 0)
      ) {
        alert(
          "Selecciona al menos una opción para los productos a elección."
        );
        return false;
      }
    }

    return true;
  };

  const crearPromocion = () => {
    if (!validarPromo(nuevaPromo)) return;

    setPromociones((actuales) => [
      ...actuales,
      {
        ...nuevaPromo,
        id: Date.now(),
        precio: Number(nuevaPromo.precio),
      },
    ]);

    setNuevaPromo(crearPromoVacia());
    setMostrarNuevaPromo(false);
  };

  const abrirEditarPromo = (promo) => {
    setPromoEditando({
      ...promo,
      items: promo.items.map((item) => ({
        ...item,
        opciones: item.opciones || [],
      })),
    });
  };

  const guardarEdicionPromo = () => {
    if (!validarPromo(promoEditando)) return;

    const actualizada = {
      ...promoEditando,
      nombre: promoEditando.nombre.trim(),
      precio: Number(promoEditando.precio),
    };

    setPromociones((actuales) =>
      actuales.map((promo) =>
        promo.id === actualizada.id
          ? actualizada
          : promo
      )
    );

    setPromoEditando(null);
  };

  const eliminarPromo = (id) => {
    const promo = promociones.find(
      (p) => p.id === id
    );

    if (
      !window.confirm(
        `¿Eliminar la promoción "${promo?.nombre}"?`
      )
    ) {
      return;
    }

    setPromociones((actuales) =>
      actuales.filter((promo) => promo.id !== id)
    );
  };

  const promoDisponible = (promo) => {
    if (!promo.activa) return false;

    const ahora = new Date();
    const diaActual = diasSemana[ahora.getDay()];

    if (
      promo.dias.length > 0 &&
      !promo.dias.includes(diaActual)
    ) {
      return false;
    }

    const horaActual = ahora
      .toTimeString()
      .slice(0, 5);

    if (
      promo.horaInicio &&
      horaActual < promo.horaInicio
    ) {
      return false;
    }

    if (
      promo.horaFin &&
      horaActual > promo.horaFin
    ) {
      return false;
    }

    return true;
  };

  const obtenerProductosPromo = (promo) => {
    const resultado = [];

    promo.items.forEach((item) => {
      if (item.tipo === "fijo") {
        const producto = productos.find(
          (p) => p.id === Number(item.productoId)
        );

        if (producto) {
          for (
            let i = 0;
            i < Number(item.cantidad);
            i++
          ) {
            resultado.push({
              tipo: "fijo",
              producto,
            });
          }
        }
      } else {
        for (
          let i = 0;
          i < Number(item.cantidad);
          i++
        ) {
          resultado.push({
            tipo: "eleccion",
            opciones: productos.filter((p) =>
              item.opciones
                .map(Number)
                .includes(p.id)
            ),
          });
        }
      }
    });

    return resultado;
  };

  const abrirPromo = (promo) => {
    const pasos = obtenerProductosPromo(promo);

    if (pasos.length === 0) {
      alert(
        "Esta promoción no tiene productos válidos."
      );
      return;
    }

    setPromoSeleccionada(promo);
    setPasoPromo(0);
    setItemsPromoPersonalizados([]);

    const primerPaso = pasos[0];

    if (primerPaso.tipo === "fijo") {
      setProductoSeleccionado(primerPaso.producto);
      setIngredientesActivos([
        ...primerPaso.producto.ingredientes,
      ]);
      setExtrasActivos([]);
      setObservacion("");
    } else {
      setProductoSeleccionado(null);
      setIngredientesActivos([]);
      setExtrasActivos([]);
      setObservacion("");
    }
  };

  const pasosPromo = promoSeleccionada
    ? obtenerProductosPromo(promoSeleccionada)
    : [];

  const pasoActualPromo = pasosPromo[pasoPromo];

  const seleccionarProductoEleccion = (producto) => {
    setProductoSeleccionado(producto);
    setIngredientesActivos([
      ...producto.ingredientes,
    ]);
    setExtrasActivos([]);
    setObservacion("");
  };

  const guardarPasoPromo = () => {
    if (
      !pasoActualPromo ||
      !productoSeleccionado
    ) {
      alert("Selecciona un producto.");
      return;
    }

    const itemPersonalizado = {
      productoId: productoSeleccionado.id,
      nombre: productoSeleccionado.nombre,
      ingredientesQuitados:
        productoSeleccionado.ingredientes.filter(
          (ingrediente) =>
            !ingredientesActivos.includes(
              ingrediente
            )
        ),
      extras: [...extrasActivos],
      observacion,
    };

    const nuevosItems = [
      ...itemsPromoPersonalizados,
      itemPersonalizado,
    ];

    if (
      pasoPromo <
      pasosPromo.length - 1
    ) {
      const siguienteIndice = pasoPromo + 1;
      const siguiente =
        pasosPromo[siguienteIndice];

      setItemsPromoPersonalizados(nuevosItems);
      setPasoPromo(siguienteIndice);

      if (siguiente.tipo === "fijo") {
        setProductoSeleccionado(
          siguiente.producto
        );
        setIngredientesActivos([
          ...siguiente.producto.ingredientes,
        ]);
      } else {
        setProductoSeleccionado(null);
        setIngredientesActivos([]);
      }

      setExtrasActivos([]);
      setObservacion("");

      return;
    }

    const promoPedido = {
      id: Date.now(),
      tipo: "promocion",
      promoId: promoSeleccionada.id,
      nombre: promoSeleccionada.nombre,
      precio: Number(promoSeleccionada.precio),
      cantidad: 1,
      productos: nuevosItems,
    };

    setMesas((actuales) =>
      actuales.map((mesa) =>
        mesa.id === mesaActiva
          ? {
              ...mesa,
              pedido: [
                ...mesa.pedido,
                promoPedido,
              ],
            }
          : mesa
      )
    );

    setPromoSeleccionada(null);
    setProductoSeleccionado(null);
    setItemsPromoPersonalizados([]);
    setPasoPromo(0);
  };

  const renderFormularioPromo = (
    promo,
    setPromo,
    guardar,
    titulo,
    esEdicion = false
  ) => (
    <div className="modal-fondo">
      <div className="modal modal-grande">
        <button
          className="cerrar-modal"
          onClick={() =>
            esEdicion
              ? setPromoEditando(null)
              : setMostrarNuevaPromo(false)
          }
        >
          ✕
        </button>

        <h2>{titulo}</h2>

        <input
          placeholder="Nombre de la promoción"
          value={promo.nombre}
          onChange={(e) =>
            setPromo({
              ...promo,
              nombre: e.target.value,
            })
          }
        />

        <input
          type="number"
          placeholder="Precio promoción"
          value={promo.precio}
          onChange={(e) =>
            setPromo({
              ...promo,
              precio: e.target.value,
            })
          }
        />

        <h3>Productos incluidos</h3>

        {promo.items.map((item, index) => (
          <div
            className="promo-item-editor"
            key={item.id}
          >
            <div className="promo-item-cabecera">
              <strong>
                Producto {index + 1}
              </strong>

              <button
                className="btn-borrar"
                onClick={() =>
                  eliminarItemPromo(
                    item.id,
                    esEdicion
                  )
                }
              >
                🗑️
              </button>
            </div>

            <div className="selector-tipo">
              <button
                className={
                  item.tipo === "fijo"
                    ? "activo"
                    : ""
                }
                onClick={() => {
                  const cambiar = (actual) => ({
                    ...actual,
                    items: actual.items.map(
                      (x) =>
                        x.id === item.id
                          ? {
                              ...x,
                              tipo: "fijo",
                              productoId:
                                x.productoId ||
                                productos[0]?.id ||
                                "",
                            }
                          : x
                    ),
                  });

                  if (esEdicion) {
                    setPromoEditando(cambiar);
                  } else {
                    setNuevaPromo(cambiar);
                  }
                }}
              >
                Producto fijo
              </button>

              <button
                className={
                  item.tipo === "eleccion"
                    ? "activo"
                    : ""
                }
                onClick={() => {
                  const cambiar = (actual) => ({
                    ...actual,
                    items: actual.items.map(
                      (x) =>
                        x.id === item.id
                          ? {
                              ...x,
                              tipo: "eleccion",
                              opciones:
                                x.opciones?.length
                                  ? x.opciones
                                  : productos.length
                                  ? [
                                      productos[0].id,
                                    ]
                                  : [],
                            }
                          : x
                    ),
                  });

                  if (esEdicion) {
                    setPromoEditando(cambiar);
                  } else {
                    setNuevaPromo(cambiar);
                  }
                }}
              >
                A elección
              </button>
            </div>

            {item.tipo === "fijo" ? (
              <select
                value={item.productoId}
                onChange={(e) =>
                  actualizarItemPromo(
                    item.id,
                    "productoId",
                    Number(e.target.value),
                    esEdicion
                  )
                }
              >
                {productos.map((producto) => (
                  <option
                    key={producto.id}
                    value={producto.id}
                  >
                    {producto.nombre}
                  </option>
                ))}
              </select>
            ) : (
              <div className="opciones-promo">
                <p>
                  Selecciona las opciones que podrá elegir el cliente:
                </p>

                {productos.map((producto) => (
                  <label
                    key={producto.id}
                    className="opcion"
                  >
                    <input
                      type="checkbox"
                      checked={(item.opciones || [])
                        .map(Number)
                        .includes(producto.id)}
                      onChange={() =>
                        toggleOpcionPromo(
                          item.id,
                          producto.id,
                          esEdicion
                        )
                      }
                    />

                    {producto.nombre}
                  </label>
                ))}
              </div>
            )}

            <div className="cantidad-editor">
              <span>Cantidad:</span>

              <button
                onClick={() =>
                  actualizarItemPromo(
                    item.id,
                    "cantidad",
                    Math.max(
                      1,
                      Number(item.cantidad) - 1
                    ),
                    esEdicion
                  )
                }
              >
                −
              </button>

              <strong>{item.cantidad}</strong>

              <button
                onClick={() =>
                  actualizarItemPromo(
                    item.id,
                    "cantidad",
                    Number(item.cantidad) + 1,
                    esEdicion
                  )
                }
              >
                +
              </button>
            </div>
          </div>
        ))}

        <button
          className="btn-agregar-item"
          onClick={() =>
            agregarItemPromo(esEdicion)
          }
        >
          ＋ AGREGAR PRODUCTO A LA PROMO
        </button>

        <h3>Días disponibles</h3>

        <div className="dias">
          {diasSemana.map((dia) => (
          <button
              key={dia}
              className={
                promo.dias.includes(dia)
                  ? "dia-activo"
                  : ""
              }
              onClick={() =>
                toggleDiaPromo(
                  dia,
                  esEdicion
                )
              }
            >
              {dia.slice(0, 3)}
            </button>
          ))}
        </div>

        <h3>Horario</h3>

        <div className="horario">
          <label>
            Desde
            <input
              type="time"
              value={promo.horaInicio}
              onChange={(e) =>
                setPromo({
                  ...promo,
                  horaInicio: e.target.value,
                })
              }
            />
          </label>

          <label>
            Hasta
            <input
              type="time"
              value={promo.horaFin}
              onChange={(e) =>
                setPromo({
                  ...promo,
                  horaFin: e.target.value,
                })
              }
            />
          </label>
        </div>

        <label className="switch-promo">
          <input
            type="checkbox"
            checked={promo.activa}
            onChange={(e) =>
              setPromo({
                ...promo,
                activa: e.target.checked,
              })
            }
          />

          Promoción activa
        </label>

        <button
          className="btn-agregar"
          onClick={guardar}
        >
          💾 GUARDAR PROMOCIÓN
        </button>
      </div>
    </div>
  );

  return (
    <div className="app">
      <header>
        <div>
          <h1>ENTRETERICO</h1>
          <p>Sistema de pedidos</p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            className="btn-secundario"
            onClick={() => setMostrarAdministrarMesas(true)}
          >
            🪑 Mesas
          </button>

        <button
          className="btn-secundario"
          onClick={() =>
            setMostrarProductos(true)
          }
        >
          ⚙️ Productos
        </button>
        </div>
      </header>

      {!mesaActiva && (
        <main>
          <div className="titulo-seccion">
            <h2>Mesas</h2>
            <span>{mesas.length} mesas</span>
          </div>

          <div className="mesas">
            {mesas.map((mesa) => {
              const ocupada =
                mesa.pedido.length > 0;

              return (
                <button
                  key={mesa.id}
                  className={`mesa ${
                    ocupada ? "ocupada" : ""
                  }`}
                  onClick={() =>
                    abrirMesa(mesa)
                  }
                >
                  <span className="mesa-icono">
                    🪑
                  </span>

                  <strong>{mesa.nombre}</strong>

                  <small>
                    {ocupada
                      ? "Pedido activo"
                      : "Disponible"}
                  </small>

                  {ocupada && (
                    <span className="total-mesa">
                      $
                      {totalPedido(
                        mesa.pedido
                      ).toLocaleString("es-CL")}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </main>
      )}

      {mesaActiva && mesaActual && (
        <main className="pedido-layout">
          <section className="zona-productos">
            <div className="barra-mesa">
              <button
                className="btn-volver"
                onClick={() =>
                  setMesaActiva(null)
                }
              >
                ← Mesas
              </button>

              <div>
                <h2>{mesaActual.nombre}</h2>

                <button
                  className="link-boton"
                  onClick={() => {
                    setNombreMesa(
                      mesaActual.nombre
                    );
                    setMostrarRenombrar(true);
                  }}
                >
                  ✏️ Cambiar nombre
                </button>
              </div>
            </div>

            <h3 className="subtitulo-seccion">
              Productos
            </h3>

            <div className="productos-grid">
              {productos.map((producto) => (
                <button
                  key={producto.id}
                  className="producto"
                  onClick={() =>
                    abrirProducto(producto)
                  }
                >
                  <strong>
                    {producto.nombre}
                  </strong>

                  <span>
                    {producto.categoria}
                  </span>

                  <b>
                    $
                    {Number(
                      producto.precio
                    ).toLocaleString("es-CL")}
                  </b>
                </button>
              ))}
            </div>

            <div className="separador-titulo">
              <h3>🎉 Promociones</h3>
            </div>

            <div className="productos-grid">
              {promociones.length === 0 && (
                <div className="sin-promos">
                  Aún no hay promociones creadas.
                </div>
              )}

              {promociones.map((promo) => {
                const disponible =
                  promoDisponible(promo);

                return (
                  <button
                    key={promo.id}
                    className={`producto promo-card ${
                      !disponible
                        ? "promo-no-disponible"
                        : ""
                    }`}
                    disabled={!disponible}
                    onClick={() =>
                      abrirPromo(promo)
                    }
                  >
                    <strong>
                      🎉 {promo.nombre}
                    </strong>

                    <span>
                      {disponible
                        ? "Disponible"
                        : "No disponible ahora"}
                    </span>

                    <b>
                      $
                      {Number(
                        promo.precio
                      ).toLocaleString("es-CL")}
                    </b>
                  </button>
                );
              })}

              <button
                className="producto agregar-producto"
                onClick={() => {
                  setNuevaPromo(
                    crearPromoVacia()
                  );
                  setMostrarNuevaPromo(true);
                }}
              >
                <strong>＋</strong>
                <span>
                  Crear promoción
                </span>
              </button>
            </div>
          </section>

          <aside className="carrito">
            <h2>Pedido</h2>

            {mesaActual.pedido.length === 0 ? (
              <div className="pedido-vacio">
                Aún no hay productos
              </div>
            ) : (
              <div className="items-pedido">
                {mesaActual.pedido.map(
                  (item) => (
                    <div
                      className="item-pedido"
                      key={item.id}
                    >
                      <div className="item-info">
                        <strong>
                          {item.tipo ===
                          "promocion"
                            ? "🎉 "
                            : ""}
                          {item.nombre}
                        </strong>

                        {item.tipo ===
                          "promocion" &&
                          item.productos.map(
                            (producto, index) => (
                              <small
                                key={index}
                                className="detalle-promo-pedido"
                              >
                                • {producto.nombre}
                                {producto
                                  .ingredientesQuitados
                                  ?.length > 0 &&
                                  ` — Sin ${producto.ingredientesQuitados.join(
                                    ", "
                                  )}`}
                                {producto.extras
                                  ?.length > 0 &&
                                  ` — + ${producto.extras.join(
                                    ", "
                                  )}`}
                                {producto.observacion &&
                                  ` — ${producto.observacion}`}
                              </small>
                            )
                          )}

                        {item.tipo !==
                          "promocion" &&
                          item
                            .ingredientesQuitados
                            ?.length > 0 && (
                            <small>
                              ❌ Sin:{" "}
                              {item.ingredientesQuitados.join(
                                ", "
                              )}
                            </small>
                          )}

                        {item.tipo !==
                          "promocion" &&
                          item.extras?.length >
                            0 && (
                            <small>
                              ➕{" "}
                              {item.extras.join(", ")}
                            </small>
                          )}

                        {item.tipo !==
                          "promocion" &&
                          item.observacion && (
                            <small>
                              📝 {item.observacion}
                            </small>
                          )}
                      </div>

                      <button
                        className="btn-eliminar"
                        onClick={() =>
                          eliminarItem(item.id)
                        }
                      >
                        ✕
                      </button>

                      <div className="cantidad">
                        <button
                          onClick={() =>
                            cambiarCantidad(
                              item.id,
                              -1
                            )
                          }
                        >
                          −
                        </button>

                        <strong>
                          {item.cantidad}
                        </strong>

                        <button
                          onClick={() =>
                            cambiarCantidad(
                              item.id,
                              1
                            )
                          }
                        >
                          +
                        </button>
                      </div>

                      <b>
                        $
                        {(
                          item.precio *
                          item.cantidad
                        ).toLocaleString("es-CL")}
                      </b>
                    </div>
                  )
                )}
              </div>
            )}

            <div className="total">
              <span>Total</span>

              <strong>
                $
                {totalPedido(
                  mesaActual.pedido
                ).toLocaleString("es-CL")}
              </strong>
            </div>

            <button
              className="btn-cocina"
              disabled={
                mesaActual.pedido.length === 0
              }
              onClick={() =>
                alert(
                  "Próximamente: envío a cocina 🖨️"
                )
              }
            >
              🖨️ ENVIAR A COCINA
            </button>

            <button
              className="btn-cerrar"
              disabled={
                mesaActual.pedido.length === 0
              }
              onClick={cerrarMesa}
            >
              💰 CERRAR MESA
            </button>
          </aside>
        </main>
      )}

      {productoSeleccionado &&
        !promoSeleccionada && (
          <div className="modal-fondo">
            <div className="modal">
              <button
                className="cerrar-modal"
                onClick={() =>
                  setProductoSeleccionado(null)
                }
              >
                ✕
              </button>

              <h2>
                {productoSeleccionado.nombre}
              </h2>

              <h3>
                $
                {Number(
                  productoSeleccionado.precio
                ).toLocaleString("es-CL")}
              </h3>

              <div className="grupo">
                <h4>Ingredientes</h4>

                <p>
                  Desmarca los ingredientes que
                  no quieres.
                </p>

                {productoSeleccionado.ingredientes.map(
                  (ingrediente) => (
                    <label
                      key={ingrediente}
                      className="opcion"
                    >
                      <input
                        type="checkbox"
                        checked={ingredientesActivos.includes(
                          ingrediente
                        )}
                        onChange={() =>
                          setIngredientesActivos(
                            (actuales) =>
                              actuales.includes(
                                ingrediente
                              )
                                ? actuales.filter(
                                    (x) =>
                                      x !==
                                      ingrediente
                                  )
                                : [
                                    ...actuales,
                                    ingrediente,
                                  ]
                          )
                        }
                      />

                      {ingrediente}
                    </label>
                  )
                )}
              </div>

              {productoSeleccionado.extras
                .length > 0 && (
                <div className="grupo">
                  <h4>
                    Extras / Aderezos
                  </h4>

                  {productoSeleccionado.extras.map(
                    (extra) => (
                      <label
                        key={extra}
                        className="opcion"
                      >
                        <input
                          type="checkbox"
                          checked={extrasActivos.includes(
                            extra
                          )}
                          onChange={() =>
                            setExtrasActivos(
                              (actuales) =>
                                actuales.includes(
                                  extra
                                )
                                  ? actuales.filter(
                                      (x) =>
                                        x !== extra
                                    )
                                  : [
                                      ...actuales,
                                      extra,
                                    ]
                            )
                          }
                        />

                        {extra}
                      </label>
                    )
                  )}
                </div>
              )}

              <div className="grupo">
                <h4>Observación</h4>

                <textarea
                  placeholder="Ej: bien tostado..."
                  value={observacion}
                  onChange={(e) =>
                    setObservacion(
                      e.target.value
                    )
                  }
                />
              </div>

              <button
                className="btn-agregar"
                onClick={agregarAlPedido}
              >
                AGREGAR AL PEDIDO
              </button>
            </div>
          </div>
        )}

      {promoSeleccionada &&
        pasoActualPromo && (
          <div className="modal-fondo">
            <div className="modal">
              <button
                className="cerrar-modal"
                onClick={() => {
                  setPromoSeleccionada(null);
                  setProductoSeleccionado(null);
                  setItemsPromoPersonalizados(
                    []
                  );
                  setPasoPromo(0);
                }}
              >
                ✕
              </button>

              <div className="paso-promo">
                🎉 {promoSeleccionada.nombre}

                <small>
                  Producto {pasoPromo + 1} de{" "}
                  {pasosPromo.length}
                </small>
              </div>

              {pasoActualPromo.tipo ===
                "eleccion" &&
                !productoSeleccionado && (
                  <>
                    <h2>
                      Elige un producto
                    </h2>

                    <div className="elecciones-grid">
                      {pasoActualPromo.opciones.map(
                        (producto) => (
                          <button
                            key={producto.id}
                            className="producto"
                            onClick={() =>
                              seleccionarProductoEleccion(
                                producto
                              )
                            }
                          >
                            <strong>
                              {producto.nombre}
                            </strong>

                            <span>
                              {
                                producto.categoria
                              }
                            </span>
                          </button>
                        )
                      )}
                    </div>
                  </>
                )}

              {productoSeleccionado && (
                <>
                  <h2>
                    {productoSeleccionado.nombre}
                  </h2>

                  <div className="grupo">
                    <h4>Ingredientes</h4>

                    {productoSeleccionado.ingredientes.map(
                      (ingrediente) => (
                        <label
                          key={ingrediente}
                          className="opcion"
                        >
                          <input
                            type="checkbox"
                            checked={ingredientesActivos.includes(
                              ingrediente
                            )}
                            onChange={() =>
                              setIngredientesActivos(
                                (actuales) =>
                                  actuales.includes(
                                    ingrediente
                                  )
                                    ? actuales.filter(
                                        (x) =>
                                          x !==
                                          ingrediente
                                      )
                                    : [
                                        ...actuales,
                                        ingrediente,
                                      ]
                              )
                            }
                          />

                          {ingrediente}
                        </label>
                      )
                    )}
                  </div>

                  {productoSeleccionado.extras
                    .length > 0 && (
                    <div className="grupo">
                      <h4>
                        Extras / Aderezos
                      </h4>

                      {productoSeleccionado.extras.map(
                        (extra) => (
                          <label
                            key={extra}
                            className="opcion"
                          >
                            <input
                              type="checkbox"
                              checked={extrasActivos.includes(
                                extra
                              )}
                              onChange={() =>
                                setExtrasActivos(
                                  (actuales) =>
                                    actuales.includes(
                                      extra
                                    )
                                      ? actuales.filter(
                                          (x) =>
                                            x !==
                                            extra
                                        )
                                      : [
                                          ...actuales,
                                          extra,
                                        ]
                                )
                              }
                            />

                            {extra}
                          </label>
                        )
                      )}
                    </div>
                  )}

                  <div className="grupo">
                    <h4>Observación</h4>

                    <textarea
                      value={observacion}
                      placeholder="Observación para este producto"
                      onChange={(e) =>
                        setObservacion(
                          e.target.value
                        )
                      }
                    />
                  </div>

                  <button
                    className="btn-agregar"
                    onClick={guardarPasoPromo}
                  >
                    {pasoPromo ===
                    pasosPromo.length - 1
                      ? "🎉 AGREGAR PROMOCIÓN"
                      : "SIGUIENTE PRODUCTO →"}
                  </button>
                </>
              )}
            </div>
          </div>
        )}

      {mostrarRenombrar && (
        <div className="modal-fondo">
          <div className="modal modal-pequeno">
            <button
              className="cerrar-modal"
              onClick={() =>
                setMostrarRenombrar(false)
              }
            >
              ✕
            </button>

            <h2>Cambiar nombre</h2>

            <input
              autoFocus
              value={nombreMesa}
              onChange={(e) =>
                setNombreMesa(e.target.value)
              }
              placeholder="Ej: Juan"
            />

            <button
              className="btn-agregar"
              onClick={guardarNombreMesa}
            >
              GUARDAR
            </button>
          </div>
        </div>
      )}

      {mostrarNuevoProducto && (
        <div className="modal-fondo">
          <div className="modal">
            <button
              className="cerrar-modal"
              onClick={() =>
                setMostrarNuevoProducto(false)
              }
            >
              ✕
            </button>

            <h2>Nuevo producto</h2>

            <input
              placeholder="Nombre del producto"
              value={nuevoProducto.nombre}
              onChange={(e) =>
                setNuevoProducto({
                  ...nuevoProducto,
                  nombre: e.target.value,
                })
              }
            />

            <input
              type="number"
              placeholder="Precio"
              value={nuevoProducto.precio}
              onChange={(e) =>
                setNuevoProducto({
                  ...nuevoProducto,
                  precio: e.target.value,
                })
              }
            />

            <input
              placeholder="Categoría"
              value={nuevoProducto.categoria}
              onChange={(e) =>
                setNuevoProducto({
                  ...nuevoProducto,
                  categoria: e.target.value,
                })
              }
            />

            <textarea
              placeholder="Ingredientes separados por coma"
              value={
                nuevoProducto.ingredientes
              }
              onChange={(e) =>
                setNuevoProducto({
                  ...nuevoProducto,
                  ingredientes: e.target.value,
                })
              }
            />

            <textarea
              placeholder="Extras / aderezos separados por coma"
              value={nuevoProducto.extras}
              onChange={(e) =>
                setNuevoProducto({
                  ...nuevoProducto,
                  extras: e.target.value,
                })
              }
            />

            <button
              className="btn-agregar"
              onClick={crearProducto}
            >
              CREAR PRODUCTO
            </button>
          </div>
        </div>
      )}

      {mostrarProductos && (
        <div className="modal-fondo">
          <div className="modal modal-grande">
            <button
              className="cerrar-modal"
              onClick={() =>
                setMostrarProductos(false)
              }
            >
              ✕
            </button>

            <h2>Productos</h2>

            <button
              className="btn-agregar"
              onClick={() => {
                setMostrarProductos(false);
                setMostrarNuevoProducto(true);
              }}
            >
              ＋ NUEVO PRODUCTO
            </button>

            <button
              className="btn-promociones"
              onClick={() => {
                setMostrarProductos(false);
                setMostrarPromociones(true);
              }}
            >
              🎉 ADMINISTRAR PROMOCIONES
            </button>

            <div className="lista-productos">
              {productos.map((producto) => (
                <div
                  key={producto.id}
                  className="producto-lista"
                >
                  <div className="producto-datos">
                    <strong>
                      {producto.nombre}
                    </strong>

                    <small>
                      {producto.categoria}
                    </small>

                    {producto.ingredientes
                      .length > 0 && (
                      <small>
                        🧅{" "}
                        {producto.ingredientes.join(
                          ", "
                        )}
                      </small>
                    )}

                    {producto.extras.length > 0 && (
                      <small>
                        ➕{" "}
                        {producto.extras.join(
                          ", "
                        )}
                      </small>
                    )}
                  </div>

                  <div className="producto-acciones">
                    <b>
                      $
                      {Number(
                        producto.precio
                      ).toLocaleString(
                        "es-CL"
                      )}
                    </b>

                    <div>
                      <button
                        className="btn-editar"
                        onClick={() =>
                          abrirEditarProducto(
                            producto
                          )
                        }
                      >
                        ✏️
                      </button>

                      <button
                        className="btn-borrar"
                        onClick={() =>
                          eliminarProducto(
                            producto.id
                          )
                        }
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {productoEditando && (
        <div className="modal-fondo">
          <div className="modal">
            <button
              className="cerrar-modal"
              onClick={() =>
                setProductoEditando(null)
              }
            >
              ✕
            </button>

            <h2>Editar producto</h2>

            <input
              placeholder="Nombre"
              value={
                productoEditando.nombre
              }
              onChange={(e) =>
                setProductoEditando({
                  ...productoEditando,
                  nombre: e.target.value,
                })
              }
            />

            <input
              type="number"
              placeholder="Precio"
              value={
                productoEditando.precio
              }
              onChange={(e) =>
                setProductoEditando({
                  ...productoEditando,
                  precio: e.target.value,
                })
              }
            />

            <input
              placeholder="Categoría"
              value={
                productoEditando.categoria
              }
              onChange={(e) =>
                setProductoEditando({
                  ...productoEditando,
                  categoria: e.target.value,
                })
              }
            />

            <textarea
              placeholder="Ingredientes separados por coma"
              value={
                productoEditando
                  .ingredientesTexto
              }
              onChange={(e) =>
                setProductoEditando({
                  ...productoEditando,
                  ingredientesTexto:
                    e.target.value,
                })
              }
            />

            <textarea
              placeholder="Extras / aderezos separados por coma"
              value={
                productoEditando.extrasTexto
              }
              onChange={(e) =>
                setProductoEditando({
                  ...productoEditando,
                  extrasTexto:
                    e.target.value,
                })
              }
            />

            <button
              className="btn-agregar"
              onClick={
                guardarEdicionProducto
              }
            >
              💾 GUARDAR CAMBIOS
            </button>
          </div>
        </div>
      )}

      {mostrarPromociones && (
        <div className="modal-fondo">
          <div className="modal modal-grande">
            <button
              className="cerrar-modal"
              onClick={() =>
                setMostrarPromociones(false)
              }
            >
              ✕
            </button>

            <h2>🎉 Promociones</h2>

            <button
              className="btn-agregar"
              onClick={() => {
                setNuevaPromo(
                  crearPromoVacia()
                );
                setMostrarNuevaPromo(true);
              }}
            >
              ＋ CREAR PROMOCIÓN
            </button>

            <div className="lista-promos">
              {promociones.length === 0 && (
                <p className="pedido-vacio">
                  Todavía no has creado promociones.
                </p>
              )}

              {promociones.map((promo) => (
                <div
                  className="promo-lista"
                  key={promo.id}
                >
                  <div>
                    <strong>
                      🎉 {promo.nombre}
                    </strong>

                    <small>
                      $
                      {Number(
                        promo.precio
                      ).toLocaleString(
                        "es-CL"
                      )}
                    </small>

                    <small>
                      {promo.activa
                        ? "🟢 Activa"
                        : "🔴 Desactivada"}
                    </small>

                    <small>
                      📅{" "}
                      {promo.dias.length === 7
                        ? "Todos los días"
                        : promo.dias.join(", ")}
                    </small>

                    {(promo.horaInicio ||
                      promo.horaFin) && (
                      <small>
                        🕒{" "}
                        {promo.horaInicio ||
                          "--:--"}{" "}
                        -{" "}
                        {promo.horaFin ||
                          "--:--"}
                      </small>
                    )}
                  </div>

                  <div className="producto-acciones">
                    <button
                      className="btn-editar"
                      onClick={() =>
                        abrirEditarPromo(
                          promo
                        )
                      }
                    >
                      ✏️
                    </button>

                    <button
                      className="btn-borrar"
                      onClick={() =>
                        eliminarPromo(promo.id)
                      }
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {mostrarNuevaPromo &&
        renderFormularioPromo(
          nuevaPromo,
          setNuevaPromo,
          crearPromocion,
          "Nueva promoción"
        )}

      {promoEditando &&
        renderFormularioPromo(
          promoEditando,
          setPromoEditando,
          guardarEdicionPromo,
          "Editar promoción",
          true
        )}
      {mostrarAdministrarMesas && (
        <div className="modal-fondo">
          <div className="modal modal-grande">
            <button className="cerrar-modal" onClick={() => setMostrarAdministrarMesas(false)}>
              ✕
            </button>

            <h2>🪑 Administrar mesas</h2>

            <div className="form-agregar-mesa">
              <input
                type="text"
                placeholder="Nombre nueva mesa (opcional)"
                value={nombreNuevaMesa}
                onChange={(e) => setNombreNuevaMesa(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && agregarMesa()}
              />
              <button className="btn-agregar" onClick={agregarMesa}>
                ➕ AGREGAR MESA
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "20px" }}>
              {mesas.map((mesa) => {
                const ocupada = mesa.pedido.length > 0;

                return (
                  <div
                    key={mesa.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "12px",
                      border: "1px solid #ddd",
                      borderRadius: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    {mesaEditando === mesa.id ? (
                      <>
                        <input
                          type="text"
                          value={nombreMesaEditando}
                          onChange={(e) => setNombreMesaEditando(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && guardarEdicionMesa()}
                          style={{ flex: 1, minWidth: "180px" }}
                          autoFocus
                        />
                        <button className="btn-agregar" onClick={guardarEdicionMesa}>
                          💾 Guardar
                        </button>
                        <button
                          className="btn-secundario"
                          onClick={() => {
                            setMesaEditando(null);
                            setNombreMesaEditando("");
                          }}
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <>
                        <div style={{ flex: 1, minWidth: "150px" }}>
                          <strong>🪑 {mesa.nombreOriginal}</strong>
                          <div style={{ fontSize: "13px", marginTop: "4px" }}>
                            {ocupada ? "🔴 Pedido activo" : "🟢 Disponible"}
                          </div>
                        </div>

                        <button className="btn-secundario" onClick={() => iniciarEdicionMesa(mesa)}>
                          ✏️ Editar
                        </button>

                        <button className="btn-borrar" onClick={() => eliminarMesa(mesa.id)}>
                          🗑️ Eliminar
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: "20px", textAlign: "center" }}>
              <strong>Total de mesas: {mesas.length}</strong>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;