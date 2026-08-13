import { useEffect, useState } from "react";
import { supabase } from "./supabase";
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

  const [cargandoMesas, setCargandoMesas] = useState(true);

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

  const [mostrarCobro, setMostrarCobro] = useState(false);
  const [modoCobro, setModoCobro] = useState(null);
  const [metodoPago, setMetodoPago] = useState(null);
  const [productosSeleccionados, setProductosSeleccionados] = useState([]);
  const [cantidadesSeparadas, setCantidadesSeparadas] = useState({});
  const [metodoPagoSeparado, setMetodoPagoSeparado] = useState(null);

  const [mostrarPromociones, setMostrarPromociones] = useState(false);
  const [mostrarNuevaPromo, setMostrarNuevaPromo] = useState(false);
  const [promoEditando, setPromoEditando] = useState(null);
  const [nuevaPromo, setNuevaPromo] = useState(crearPromoVacia());

  const [promoSeleccionada, setPromoSeleccionada] = useState(null);
  const [pasoPromo, setPasoPromo] = useState(0);
  const [itemsPromoPersonalizados, setItemsPromoPersonalizados] = useState([]);

  // Categorías sincronizadas con Supabase
  const [categorias, setCategorias] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState("Todos");
  const [mostrarCategorias, setMostrarCategorias] = useState(false);
  const [nombreNuevaCategoria, setNombreNuevaCategoria] = useState("");
  const [categoriaEditando, setCategoriaEditando] = useState(null);
  const [nombreCategoriaEditando, setNombreCategoriaEditando] = useState("");
  const [categoriaAEliminar, setCategoriaAEliminar] = useState(null);
  const [categoriaDestino, setCategoriaDestino] = useState("");

  useEffect(() => {
    const cargarDatosIniciales = async () => {
      await Promise.all([
        cargarProductos(),
        cargarPromociones(),
        cargarCategorias(),
      ]);

      await cargarMesas();
      await cargarPedidos();
    };

    cargarDatosIniciales();
  }, []);

  // Sincronización en tiempo real entre Windows, Android y Supabase
  useEffect(() => {
    const canal = supabase
      .channel("entreterico-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "productos" },
        () => cargarProductos()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "categorias" },
        () => cargarCategorias()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "promociones" },
        () => cargarPromociones()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "mesas" },
        async () => {
          await cargarMesas();
          await cargarPedidos();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pedidos" },
        () => cargarPedidos()
      )
      .subscribe((estado) => {
        console.log("Realtime Entreterico:", estado);
      });

    return () => {
      supabase.removeChannel(canal);
    };
  }, []);

  async function cargarCategorias() {
    try {
      const { data, error } = await supabase
        .from("categorias")
        .select("*")
        .order("nombre", { ascending: true });

      if (error) {
        console.error("Error cargando categorías:", error);
        alert("No se pudieron cargar las categorías desde Supabase.");
        return;
      }

      setCategorias(data || []);
    } catch (error) {
      console.error("Error inesperado cargando categorías:", error);
    }
  }

  async function crearCategoria() {
    const nombre = nombreNuevaCategoria.trim();

    if (!nombre) {
      alert("Ingresa un nombre para la categoría.");
      return;
    }

    const existe = categorias.some(
      (categoria) => categoria.nombre.toLowerCase() === nombre.toLowerCase()
    );

    if (existe) {
      alert("Ya existe una categoría con ese nombre.");
      return;
    }

    const { data, error } = await supabase
      .from("categorias")
      .insert({ nombre })
      .select()
      .single();

    if (error) {
      console.error("Error creando categoría:", error);
      alert(`No se pudo crear la categoría: ${error.message || "Error desconocido"}`);
      return;
    }

    setCategorias((actuales) =>
      [...actuales, data].sort((a, b) =>
        a.nombre.localeCompare(b.nombre, "es")
      )
    );
    setNombreNuevaCategoria("");
  }

  const iniciarEdicionCategoria = (categoria) => {
    setCategoriaEditando(categoria);
    setNombreCategoriaEditando(categoria.nombre);
  };

  async function guardarEdicionCategoria() {
    if (!categoriaEditando) return;

    const nombreNuevo = nombreCategoriaEditando.trim();
    const nombreAnterior = categoriaEditando.nombre;

    if (!nombreNuevo) {
      alert("Ingresa un nombre para la categoría.");
      return;
    }

    if (nombreNuevo === nombreAnterior) {
      setCategoriaEditando(null);
      setNombreCategoriaEditando("");
      return;
    }

    const duplicada = categorias.some(
      (categoria) =>
        categoria.id !== categoriaEditando.id &&
        categoria.nombre.toLowerCase() === nombreNuevo.toLowerCase()
    );

    if (duplicada) {
      alert("Ya existe una categoría con ese nombre.");
      return;
    }

    // Primero actualizamos los productos para que no queden con la categoría antigua.
    const { error: errorProductos } = await supabase
      .from("productos")
      .update({ categoria: nombreNuevo })
      .eq("categoria", nombreAnterior);

    if (errorProductos) {
      console.error("Error actualizando productos:", errorProductos);
      alert("No se pudieron actualizar los productos de esta categoría.");
      return;
    }

    const { data, error } = await supabase
      .from("categorias")
      .update({ nombre: nombreNuevo })
      .eq("id", categoriaEditando.id)
      .select()
      .single();

    if (error) {
      // Intentamos revertir los productos si falló el cambio de categoría.
      await supabase
        .from("productos")
        .update({ categoria: nombreAnterior })
        .eq("categoria", nombreNuevo);

      console.error("Error editando categoría:", error);
      alert("No se pudo guardar el cambio de categoría.");
      return;
    }

    setProductos((actuales) =>
      actuales.map((producto) =>
        producto.categoria === nombreAnterior
          ? { ...producto, categoria: nombreNuevo }
          : producto
      )
    );

    setCategorias((actuales) =>
      actuales
        .map((categoria) =>
          categoria.id === data.id ? data : categoria
        )
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
    );

    if (categoriaActiva === nombreAnterior) {
      setCategoriaActiva(nombreNuevo);
    }

    setCategoriaEditando(null);
    setNombreCategoriaEditando("");
  }

  const abrirEliminarCategoria = (categoria) => {
    const tieneProductos = productos.some(
      (producto) => producto.categoria === categoria.nombre
    );

    if (!tieneProductos) {
      eliminarCategoria(categoria, null);
      return;
    }

    const alternativas = categorias.filter(
      (item) => item.id !== categoria.id
    );

    if (alternativas.length === 0) {
      alert("No puedes eliminar la única categoría mientras tenga productos.");
      return;
    }

    setCategoriaAEliminar(categoria);
    setCategoriaDestino(alternativas[0].nombre);
  };

  async function eliminarCategoria(categoria = categoriaAEliminar, destino = categoriaDestino) {
    if (!categoria) return;

    const productosDeCategoria = productos.filter(
      (producto) => producto.categoria === categoria.nombre
    );

    if (productosDeCategoria.length > 0) {
      if (!destino || destino === categoria.nombre) {
        alert("Selecciona una categoría de destino para los productos.");
        return;
      }

      const { error: errorProductos } = await supabase
        .from("productos")
        .update({ categoria: destino })
        .eq("categoria", categoria.nombre);

      if (errorProductos) {
        console.error("Error moviendo productos:", errorProductos);
        alert("No se pudieron mover los productos a la nueva categoría.");
        return;
      }
    }

    const { error } = await supabase
      .from("categorias")
      .delete()
      .eq("id", categoria.id);

    if (error) {
      console.error("Error eliminando categoría:", error);
      alert("No se pudo eliminar la categoría.");
      return;
    }

    if (productosDeCategoria.length > 0) {
      setProductos((actuales) =>
        actuales.map((producto) =>
          producto.categoria === categoria.nombre
            ? { ...producto, categoria: destino }
            : producto
        )
      );
    }

    setCategorias((actuales) =>
      actuales.filter((item) => item.id !== categoria.id)
    );

    if (categoriaActiva === categoria.nombre) {
      setCategoriaActiva("Todos");
    }

    setCategoriaAEliminar(null);
    setCategoriaDestino("");
  }

  async function cargarProductos() {
    try {
      const { data, error } = await supabase
        .from("productos")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) {
        console.error("Error cargando productos:", error);
        alert(
          "No se pudieron cargar los productos desde Supabase. Se mantendrán los productos locales."
        );
        return;
      }

      const productosSupabase = (data || []).map(
        (producto) => ({
          id: producto.id,
          nombre: producto.nombre,
          precio: Number(producto.precio),
          categoria: producto.categoria || "Otros",
          ingredientes: Array.isArray(producto.ingredientes)
            ? producto.ingredientes
            : [],
          extras: Array.isArray(producto.extras)
            ? producto.extras
            : [],
        })
      );

      setProductos(productosSupabase);

      localStorage.setItem(
        "entreterico_productos",
        JSON.stringify(productosSupabase)
      );
    } catch (error) {
      console.error(
        "Error inesperado cargando productos:",
        error
      );
      alert(
        "Ocurrió un error al conectar los productos con Supabase."
      );
    }
  }

  function convertirPromocionSupabase(promo) {
    const datos =
      promo.productos &&
      !Array.isArray(promo.productos) &&
      typeof promo.productos === "object"
        ? promo.productos
        : { items: Array.isArray(promo.productos) ? promo.productos : [] };

    return {
      id: promo.id,
      nombre: promo.nombre,
      precio: Number(promo.precio),
      items: Array.isArray(datos.items) ? datos.items : [],
      dias: Array.isArray(datos.dias)
        ? datos.dias
        : [...diasSemana],
      horaInicio: datos.horaInicio || "",
      horaFin: datos.horaFin || "",
      activa: promo.activo !== false,
    };
  }

  async function cargarPromociones() {
    try {
      const { data, error } = await supabase
        .from("promociones")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) {
        console.error("Error cargando promociones:", error);
        alert(
          "No se pudieron cargar las promociones desde Supabase. Se mantendrán las promociones locales."
        );
        return;
      }

      const promocionesSupabase = (data || []).map(
        convertirPromocionSupabase
      );

      setPromociones(promocionesSupabase);

      localStorage.setItem(
        "entreterico_promociones",
        JSON.stringify(promocionesSupabase)
      );
    } catch (error) {
      console.error(
        "Error inesperado cargando promociones:",
        error
      );
      alert(
        "Ocurrió un error al conectar las promociones con Supabase."
      );
    }
  }

  async function cargarPedidos() {
    try {
      const { data, error } = await supabase
        .from("pedidos")
        .select("*")
        .eq("estado", "activo");

      if (error) {
        console.error("Error cargando pedidos:", error);
        alert("No se pudieron cargar los pedidos desde Supabase.");
        return;
      }

      const pedidosPorMesa = new Map(
        (data || []).map((pedido) => [
          pedido.mesa_id,
          Array.isArray(pedido.pedido) ? pedido.pedido : [],
        ])
      );

      setMesas((actuales) =>
        actuales.map((mesa) => ({
          ...mesa,
          pedido: pedidosPorMesa.get(mesa.id) || [],
        }))
      );
    } catch (error) {
      console.error("Error inesperado cargando pedidos:", error);
      alert("Ocurrió un error al cargar los pedidos.");
    }
  }

  async function guardarPedidoSupabase(mesaId, pedido) {
    const pedidoSeguro = Array.isArray(pedido) ? pedido : [];

    try {
      if (pedidoSeguro.length === 0) {
        const { error } = await supabase
          .from("pedidos")
          .delete()
          .eq("mesa_id", mesaId);

        if (error) throw error;
        return true;
      }

      const { error } = await supabase
        .from("pedidos")
        .upsert(
          {
            mesa_id: mesaId,
            pedido: pedidoSeguro,
            total: totalPedido(pedidoSeguro),
            estado: "activo",
            updated_at: new Date().toISOString(),
          },
          { onConflict: "mesa_id" }
        );

      if (error) throw error;

      return true;
    } catch (error) {
      console.error("Error guardando pedido:", error);
      alert(
        `No se pudo guardar el pedido: ${
          error.message || "Error desconocido"
        }`
      );
      return false;
    }
  }

  async function cargarMesas() {
    try {
      setCargandoMesas(true);

      const { data, error } = await supabase
        .from("mesas")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) {
        console.error("Error cargando mesas:", error);
        alert(
          "No se pudieron cargar las mesas desde Supabase. Se usarán las mesas locales."
        );
        return;
      }

      if (data && data.length > 0) {
        const mesasSupabase = data.map((mesa) => ({
          id: mesa.id,
          nombre: mesa.nombre,
          nombreOriginal:
            mesa.nombre_original || mesa.nombre,
          pedido: [],
        }));

        setMesas(mesasSupabase);

        localStorage.setItem(
          "entreterico_mesas",
          JSON.stringify(mesasSupabase)
        );
      } else {
        const mesasActuales =
          JSON.parse(
            localStorage.getItem("entreterico_mesas")
          ) || mesasIniciales;

        const mesasParaSubir = mesasActuales.map((mesa) => ({
          nombre: mesa.nombre,
          nombre_original:
            mesa.nombreOriginal || mesa.nombre,
        }));

        const {
          data: nuevasMesas,
          error: errorInsert,
        } = await supabase
          .from("mesas")
          .insert(mesasParaSubir)
          .select();

        if (errorInsert) {
          console.error(
            "Error creando mesas:",
            errorInsert
          );
          alert(
            "No se pudieron guardar las mesas en Supabase."
          );
          return;
        }

        const mesasConvertidas = nuevasMesas.map(
          (mesa) => ({
            id: mesa.id,
            nombre: mesa.nombre,
            nombreOriginal:
              mesa.nombre_original || mesa.nombre,
            pedido: [],
          })
        );

        setMesas(mesasConvertidas);

        localStorage.setItem(
          "entreterico_mesas",
          JSON.stringify(mesasConvertidas)
        );
      }
    } catch (error) {
      console.error(
        "Error inesperado cargando mesas:",
        error
      );
      alert(
        "Ocurrió un error al conectar con Supabase."
      );
    } finally {
      setCargandoMesas(false);
    }
  }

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

  const productosFiltrados =
    categoriaActiva === "Todos"
      ? productos
      : productos.filter(
          (producto) => producto.categoria === categoriaActiva
        );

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

  const agregarAlPedido = async () => {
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

    const mesa = mesas.find((m) => m.id === mesaActiva);
    if (!mesa) return;

    const pedidoActualizado = [...mesa.pedido, item];

    const guardado = await guardarPedidoSupabase(
      mesaActiva,
      pedidoActualizado
    );

    if (!guardado) return;

    setMesas((actuales) =>
      actuales.map((mesa) =>
        mesa.id === mesaActiva
          ? { ...mesa, pedido: pedidoActualizado }
          : mesa
      )
    );

    setProductoSeleccionado(null);
  };

  const cambiarCantidad = async (itemId, cambio) => {
    const mesa = mesas.find((m) => m.id === mesaActiva);
    if (!mesa) return;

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

    const guardado = await guardarPedidoSupabase(
      mesaActiva,
      pedidoActualizado
    );

    if (!guardado) return;

    setMesas((actuales) =>
      actuales.map((mesa) =>
        mesa.id === mesaActiva
          ? { ...mesa, pedido: pedidoActualizado }
          : mesa
      )
    );
  };

  const eliminarItem = async (itemId) => {
    const mesa = mesas.find((m) => m.id === mesaActiva);
    if (!mesa) return;

    const pedidoActualizado = mesa.pedido.filter(
      (item) => item.id !== itemId
    );

    const guardado = await guardarPedidoSupabase(
      mesaActiva,
      pedidoActualizado
    );

    if (!guardado) return;

    setMesas((actuales) =>
      actuales.map((mesa) =>
        mesa.id === mesaActiva
          ? { ...mesa, pedido: pedidoActualizado }
          : mesa
      )
    );
  };

  const guardarNombreMesa = async () => {
    const nuevoNombre = nombreMesa.trim();
    if (!nuevoNombre || !mesaActiva) return;

    const { error } = await supabase
      .from("mesas")
      .update({ nombre: nuevoNombre })
      .eq("id", mesaActiva);

    if (error) {
      console.error("Error cambiando nombre de mesa:", error);
      alert("No se pudo guardar el nuevo nombre.");
      return;
    }

    setMesas((actuales) =>
      actuales.map((mesa) =>
        mesa.id === mesaActiva
          ? {
              ...mesa,
              nombre: nuevoNombre,
            }
          : mesa
      )
    );

    setMostrarRenombrar(false);
  };

  const agregarMesa = async () => {
    const nombre = nombreNuevaMesa.trim();

    const numeroSiguiente =
      mesas.length > 0
        ? mesas.length + 1
        : 1;

    const nombreFinal = nombre || `Mesa ${numeroSiguiente}`;

    const { data, error } = await supabase
      .from("mesas")
      .insert({
        nombre: nombreFinal,
        nombre_original: nombreFinal,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creando mesa:", error);
      alert("No se pudo crear la mesa.");
      return;
    }

    setMesas((actuales) => [
      ...actuales,
      {
        id: data.id,
        nombreOriginal: data.nombre_original || data.nombre,
        nombre: data.nombre,
        pedido: [],
      },
    ]);

    setNombreNuevaMesa("");
  };

  const iniciarEdicionMesa = (mesa) => {
    setMesaEditando(mesa.id);
    setNombreMesaEditando(mesa.nombreOriginal);
  };

  const guardarEdicionMesa = async () => {
    const nuevoNombre = nombreMesaEditando.trim();
    if (!nuevoNombre) {
      alert("Ingresa un nombre para la mesa.");
      return;
    }

    const mesa = mesas.find((item) => item.id === mesaEditando);
    if (!mesa) return;

    const nombreTemporal = mesa.nombre !== mesa.nombreOriginal;

    const { error } = await supabase
      .from("mesas")
      .update({
        nombre_original: nuevoNombre,
        nombre: nombreTemporal ? mesa.nombre : nuevoNombre,
      })
      .eq("id", mesaEditando);

    if (error) {
      console.error("Error editando mesa:", error);
      alert("No se pudo guardar el cambio.");
      return;
    }

    setMesas((actuales) =>
      actuales.map((item) => {
        if (item.id !== mesaEditando) return item;
        return {
          ...item,
          nombreOriginal: nuevoNombre,
          nombre: nombreTemporal ? item.nombre : nuevoNombre,
        };
      })
    );

    setMesaEditando(null);
    setNombreMesaEditando("");
  };

  const eliminarMesa = async (id) => {
    const mesa = mesas.find((mesa) => mesa.id === id);
    if (!mesa) return;

    if (mesa.pedido.length > 0) {
      alert("No puedes eliminar esta mesa porque tiene un pedido activo. Primero debes cerrar la mesa.");
      return;
    }

    if (!window.confirm(`¿Seguro que quieres eliminar "${mesa.nombreOriginal}"?`)) {
      return;
    }

    const { error } = await supabase
      .from("mesas")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error eliminando mesa:", error);
      alert("No se pudo eliminar la mesa.");
      return;
    }

    if (mesaActiva === id) setMesaActiva(null);

    setMesas((actuales) =>
      actuales.filter((mesa) => mesa.id !== id)
    );
  };

  const abrirCobro = () => {
    if (!mesaActual || mesaActual.pedido.length === 0) return;
    setModoCobro(null);
    setMetodoPago(null);
    setMostrarCobro(true);
  };

  const cambiarCantidadSeparada = (index, cambio) => {
    if (!mesaActual) return;

    const maximo = mesaActual.pedido[index]?.cantidad || 1;

    setCantidadesSeparadas((prev) => {
      const actual = prev[index] || 0;
      const nueva = Math.max(0, Math.min(maximo, actual + cambio));
      return { ...prev, [index]: nueva };
    });
  };

  const totalSeleccionSeparada = () => {
    if (!mesaActual) return 0;

    return Object.entries(cantidadesSeparadas).reduce(
      (total, [index, cantidad]) =>
        total + (mesaActual.pedido[Number(index)]?.precio || 0) * cantidad,
      0
    );
  };

  const totalUnidadesSeleccionadas = () =>
    Object.values(cantidadesSeparadas).reduce(
      (total, cantidad) => total + cantidad,
      0
    );

  const confirmarPagoSeparado = async () => {
    if (
      !mesaActual ||
      totalUnidadesSeleccionadas() === 0 ||
      !metodoPagoSeparado
    ) {
      return;
    }

    const productosPagados = [];
    const quedanProductos = mesaActual.pedido
      .map((item, index) => {
        const cantidadPagada = cantidadesSeparadas[index] || 0;

        if (cantidadPagada > 0) {
          productosPagados.push({
            ...item,
            cantidad: cantidadPagada,
          });
        }

        const cantidadRestante =
          (item.cantidad || 1) - cantidadPagada;

        return cantidadRestante > 0
          ? { ...item, cantidad: cantidadRestante }
          : null;
      })
      .filter(Boolean);

    const total = productosPagados.reduce(
      (suma, item) => suma + item.precio * (item.cantidad || 1),
      0
    );

    const venta = {
      id: Date.now(),
      fecha: new Date().toISOString(),
      mesa: mesaActual.nombre,
      total,
      metodoPago: metodoPagoSeparado,
      pedido: productosPagados,
      tipo: "cuenta_separada",
    };

    const historialAnterior = JSON.parse(
      localStorage.getItem("entreterico_historial_ventas") || "[]"
    );

    localStorage.setItem(
      "entreterico_historial_ventas",
      JSON.stringify([...historialAnterior, venta])
    );

    setMesas((prev) =>
      prev.map((mesa) =>
        mesa.id === mesaActual.id
          ? {
              ...mesa,
              pedido: quedanProductos,
              nombre:
                quedanProductos.length === 0
                  ? mesa.nombreOriginal || mesa.nombre
                  : mesa.nombre,
            }
          : mesa
      )
    );

    const mesaQuedaVacia = quedanProductos.length === 0;

    const guardado = await guardarPedidoSupabase(
      mesaActual.id,
      quedanProductos
    );

    if (!guardado) return;

    setProductosSeleccionados([]);
    setCantidadesSeparadas({});
    setMetodoPagoSeparado(null);
    setModoCobro(null);

    if (mesaQuedaVacia) {
      setMostrarCobro(false);
      setMesaActiva(null);
      alert("✅ Última cuenta pagada. La mesa quedó disponible.");
    } else {
      alert(
        `✅ Cuenta cobrada: $${total.toLocaleString("es-CL")}\n\nQuedan productos pendientes en la mesa.`
      );
    }
  };

  const seleccionarMetodoPago = (metodo) => {
    setMetodoPago(metodo);
  };

  const confirmarPagoTotal = async () => {
    if (!metodoPago) return;

    const venta = {
      id: Date.now(),
      fecha: new Date().toISOString(),
      mesa: mesaActual.nombre,
      total: totalPedido(mesaActual.pedido),
      metodoPago,
      pedido: mesaActual.pedido,
    };

    const historialAnterior = JSON.parse(
      localStorage.getItem("entreterico_historial_ventas") || "[]"
    );

    localStorage.setItem(
      "entreterico_historial_ventas",
      JSON.stringify([...historialAnterior, venta])
    );

    const guardado = await guardarPedidoSupabase(
      mesaActual.id,
      []
    );

    if (!guardado) return;

    setMesas((prev) =>
      prev.map((mesa) =>
        mesa.id === mesaActual.id
          ? {
              ...mesa,
              pedido: [],
              nombre: mesa.nombreOriginal || mesa.nombre,
            }
          : mesa
      )
    );

    setMostrarCobro(false);
    setModoCobro(null);
    setMetodoPago(null);
    setMesaActiva(null);

    alert(
      `✅ Pago registrado correctamente\n\nMétodo: ${metodoPago}`
    );
  };

  const cerrarMesa = async () => {
    if (!mesaActiva) return;

    const confirmar = window.confirm(
      "¿Cerrar esta mesa? Se eliminará el pedido y volverá a su nombre original."
    );

    if (!confirmar) return;

    const guardado = await guardarPedidoSupabase(
      mesaActiva,
      []
    );

    if (!guardado) return;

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

  const crearProducto = async () => {
    if (
      !nuevoProducto.nombre.trim() ||
      !nuevoProducto.precio ||
      !nuevoProducto.categoria
    ) {
      alert("Ingresa nombre, precio y categoría.");
      return;
    }

    const productoParaGuardar = {
      nombre: nuevoProducto.nombre.trim(),
      precio: Number(nuevoProducto.precio),
      categoria: nuevoProducto.categoria,
      ingredientes: nuevoProducto.ingredientes
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      extras: nuevoProducto.extras
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    };

    const { data, error } = await supabase
      .from("productos")
      .insert(productoParaGuardar)
      .select()
      .single();

    if (error) {
      console.error("Error creando producto:", error);
      alert("No se pudo guardar el producto.");
      return;
    }

    const producto = {
      id: data.id,
      nombre: data.nombre,
      precio: Number(data.precio),
      categoria: data.categoria || "Otros",
      ingredientes: Array.isArray(data.ingredientes)
        ? data.ingredientes
        : [],
      extras: Array.isArray(data.extras)
        ? data.extras
        : [],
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

  const guardarEdicionProducto = async () => {
    if (
      !productoEditando.nombre.trim() ||
      !productoEditando.precio ||
      !productoEditando.categoria
    ) {
      alert("Ingresa nombre, precio y categoría.");
      return;
    }

    const actualizado = {
      id: productoEditando.id,
      nombre: productoEditando.nombre.trim(),
      precio: Number(productoEditando.precio),
      categoria: productoEditando.categoria,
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

    const { error } = await supabase
      .from("productos")
      .update({
        nombre: actualizado.nombre,
        precio: actualizado.precio,
        categoria: actualizado.categoria,
        ingredientes: actualizado.ingredientes,
        extras: actualizado.extras,
      })
      .eq("id", actualizado.id);

    if (error) {
      console.error("Error editando producto:", error);
      alert("No se pudo guardar el cambio.");
      return;
    }

    setProductos((actuales) =>
      actuales.map((producto) =>
        producto.id === actualizado.id
          ? actualizado
          : producto
      )
    );

    setProductoEditando(null);
  };

  const eliminarProducto = async (id) => {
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

    const { error } = await supabase
      .from("productos")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error eliminando producto:", error);
      alert("No se pudo eliminar el producto.");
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

  const crearPromocion = async () => {
    if (!validarPromo(nuevaPromo)) return;

    const promocionParaGuardar = {
      nombre: nuevaPromo.nombre.trim(),
      precio: Number(nuevaPromo.precio),
      productos: {
        items: nuevaPromo.items,
        dias: nuevaPromo.dias,
        horaInicio: nuevaPromo.horaInicio || "",
        horaFin: nuevaPromo.horaFin || "",
      },
      activo: nuevaPromo.activa !== false,
    };

    const { data, error } = await supabase
      .from("promociones")
      .insert(promocionParaGuardar)
      .select()
      .single();

    if (error) {
      console.error("Error creando promoción:", error);
      alert(
        `No se pudo guardar la promoción: ${error.message || "Error desconocido"}`
      );
      return;
    }

    const promocion = convertirPromocionSupabase(data);

    setPromociones((actuales) => [
      ...actuales,
      promocion,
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

  const guardarEdicionPromo = async () => {
    if (!validarPromo(promoEditando)) return;

    const actualizada = {
      ...promoEditando,
      nombre: promoEditando.nombre.trim(),
      precio: Number(promoEditando.precio),
    };

    const { data, error } = await supabase
      .from("promociones")
      .update({
        nombre: actualizada.nombre,
        precio: actualizada.precio,
        productos: {
          items: actualizada.items,
          dias: actualizada.dias,
          horaInicio: actualizada.horaInicio || "",
          horaFin: actualizada.horaFin || "",
        },
        activo: actualizada.activa !== false,
      })
      .eq("id", actualizada.id)
      .select()
      .single();

    if (error) {
      console.error("Error editando promoción:", error);
      alert("No se pudo guardar el cambio.");
      return;
    }

    const promocionActualizada =
      convertirPromocionSupabase(data);

    setPromociones((actuales) =>
      actuales.map((promo) =>
        promo.id === promocionActualizada.id
          ? promocionActualizada
          : promo
      )
    );

    setPromoEditando(null);
  };

  const eliminarPromo = async (id) => {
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

    const { error } = await supabase
      .from("promociones")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error eliminando promoción:", error);
      alert("No se pudo eliminar la promoción.");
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

  const guardarPasoPromo = async () => {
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

    const mesa = mesas.find((m) => m.id === mesaActiva);
    if (!mesa) return;

    const pedidoActualizado = [
      ...mesa.pedido,
      promoPedido,
    ];

    const guardado = await guardarPedidoSupabase(
      mesaActiva,
      pedidoActualizado
    );

    if (!guardado) return;

    setMesas((actuales) =>
      actuales.map((mesa) =>
        mesa.id === mesaActiva
          ? {
              ...mesa,
              pedido: pedidoActualizado,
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
                        .map(String)
                        .includes(String(producto.id))}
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
      <style>{`
        .pedido-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(320px, 390px);
          gap: 20px;
          align-items: start;
        }

        .zona-productos {
          min-width: 0;
        }

        .barra-mesa {
          position: sticky;
          top: 0;
          z-index: 5;
          padding: 12px 0 14px;
          background: inherit;
        }

        .pos-categorias {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          padding: 4px 2px 12px;
          margin-bottom: 8px;
          scrollbar-width: thin;
        }

        .pos-categoria {
          flex: 0 0 auto;
          min-height: 52px;
          padding: 0 22px !important;
          border-radius: 14px !important;
          font-size: 15px;
          font-weight: 700;
          white-space: nowrap;
        }

        .productos-grid.pos-productos {
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 14px;
        }

        .producto.pos-producto {
          min-height: 130px;
          border-radius: 16px;
          padding: 18px 14px;
          text-align: left;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 8px;
          font-size: 16px;
        }

        .producto.pos-producto strong {
          font-size: 17px;
          line-height: 1.2;
        }

        .producto.pos-producto span {
          opacity: .72;
          font-size: 13px;
        }

        .producto.pos-producto b {
          font-size: 19px;
          margin-top: auto;
        }

        .carrito.pos-carrito {
          position: sticky;
          top: 16px;
          max-height: calc(100vh - 32px);
          overflow-y: auto;
          border-radius: 18px;
          box-shadow: 0 8px 28px rgba(0,0,0,.12);
        }

        .pos-resumen {
          position: sticky;
          bottom: 0;
          padding-top: 12px;
          background: inherit;
        }

        .pos-resumen .total {
          font-size: 24px;
          padding: 16px;
          border-radius: 14px;
        }

        @media (max-width: 900px) {
          .pedido-layout {
            grid-template-columns: 1fr;
          }

          .carrito.pos-carrito {
            position: static;
            max-height: none;
          }

          .barra-mesa {
            position: static;
          }
        }

        @media (max-width: 600px) {
          .pedido-layout {
            gap: 14px;
          }

          .productos-grid.pos-productos {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .producto.pos-producto {
            min-height: 112px;
            padding: 14px 12px;
          }

          .producto.pos-producto strong {
            font-size: 15px;
          }

          .producto.pos-producto b {
            font-size: 17px;
          }

          .pos-categoria {
            min-height: 48px;
            padding: 0 17px !important;
          }
        }
      `}</style>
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
          onClick={() => setMostrarCategorias(true)}
        >
          📂 Categorías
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

            <div className="pos-categorias">
              <button
                className={
                  categoriaActiva === "Todos"
                    ? "btn-agregar pos-categoria"
                    : "btn-secundario pos-categoria"
                }
                onClick={() => setCategoriaActiva("Todos")}
              >
                Todos
              </button>

              {categorias.map((categoria) => (
                <button
                  key={categoria.id}
                  className={
                    categoriaActiva === categoria.nombre
                      ? "btn-agregar pos-categoria"
                      : "btn-secundario pos-categoria"
                  }
                  onClick={() => setCategoriaActiva(categoria.nombre)}
                >
                  {categoria.nombre}
                </button>
              ))}
            </div>

            <div className="productos-grid pos-productos">
              {productosFiltrados.map((producto) => (
                <button
                  key={producto.id}
                  className="producto pos-producto"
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

          <aside className="carrito pos-carrito">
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

            <div className="pos-resumen">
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
              onClick={abrirCobro}
            >
              💰 CERRAR MESA
            </button>
            </div>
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

            <select
              value={nuevoProducto.categoria}
              onChange={(e) =>
                setNuevoProducto({
                  ...nuevoProducto,
                  categoria: e.target.value,
                })
              }
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.nombre}>
                  {categoria.nombre}
                </option>
              ))}
            </select>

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

      {mostrarCategorias && (
        <div className="modal-fondo">
          <div className="modal modal-grande">
            <button
              className="cerrar-modal"
              onClick={() => {
                setMostrarCategorias(false);
                setCategoriaEditando(null);
              }}
            >
              ✕
            </button>

            <h2>📂 Administrar categorías</h2>

            <div
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
                marginBottom: "20px",
              }}
            >
              <input
                style={{ flex: 1, minWidth: "180px" }}
                placeholder="Nueva categoría"
                value={nombreNuevaCategoria}
                onChange={(e) => setNombreNuevaCategoria(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && crearCategoria()
                }
              />

              <button className="btn-agregar" onClick={crearCategoria}>
                ➕ CREAR CATEGORÍA
              </button>
            </div>

            <div style={{ display: "grid", gap: "10px" }}>
              {categorias.length === 0 && (
                <div className="pedido-vacio">
                  Aún no hay categorías.
                </div>
              )}

              {categorias.map((categoria) => {
                const cantidadProductos = productos.filter(
                  (producto) => producto.categoria === categoria.nombre
                ).length;

                const editando =
                  categoriaEditando?.id === categoria.id;

                return (
                  <div
                    key={categoria.id}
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
                    {editando ? (
                      <>
                        <input
                          style={{ flex: 1, minWidth: "180px" }}
                          value={nombreCategoriaEditando}
                          onChange={(e) =>
                            setNombreCategoriaEditando(e.target.value)
                          }
                          onKeyDown={(e) =>
                            e.key === "Enter" &&
                            guardarEdicionCategoria()
                          }
                          autoFocus
                        />

                        <button
                          className="btn-agregar"
                          onClick={guardarEdicionCategoria}
                        >
                          💾 Guardar
                        </button>

                        <button
                          className="btn-secundario"
                          onClick={() => {
                            setCategoriaEditando(null);
                            setNombreCategoriaEditando("");
                          }}
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <>
                        <div style={{ flex: 1, minWidth: "180px" }}>
                          <strong>📂 {categoria.nombre}</strong>
                          <div style={{ fontSize: "13px", marginTop: "4px" }}>
                            {cantidadProductos} producto
                            {cantidadProductos === 1 ? "" : "s"}
                          </div>
                        </div>

                        <button
                          className="btn-secundario"
                          onClick={() =>
                            iniciarEdicionCategoria(categoria)
                          }
                        >
                          ✏️ Editar
                        </button>

                        <button
                          className="btn-borrar"
                          onClick={() =>
                            abrirEliminarCategoria(categoria)
                          }
                        >
                          🗑️ Eliminar
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {categoriaAEliminar && (
        <div className="modal-fondo">
          <div className="modal modal-pequeno">
            <button
              className="cerrar-modal"
              onClick={() => {
                setCategoriaAEliminar(null);
                setCategoriaDestino("");
              }}
            >
              ✕
            </button>

            <h2>Eliminar categoría</h2>

            <p>
              La categoría <strong>{categoriaAEliminar.nombre}</strong> tiene
              productos. Elige a qué categoría se moverán antes de eliminarla.
            </p>

            <select
              value={categoriaDestino}
              onChange={(e) => setCategoriaDestino(e.target.value)}
            >
              <option value="">Selecciona una categoría</option>
              {categorias
                .filter(
                  (categoria) =>
                    categoria.id !== categoriaAEliminar.id
                )
                .map((categoria) => (
                  <option
                    key={categoria.id}
                    value={categoria.nombre}
                  >
                    {categoria.nombre}
                  </option>
                ))}
            </select>

            <button
              className="btn-borrar"
              style={{ width: "100%", marginTop: "14px" }}
              onClick={() => eliminarCategoria()}
            >
              🗑️ MOVER PRODUCTOS Y ELIMINAR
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

            <select
              value={productoEditando.categoria}
              onChange={(e) =>
                setProductoEditando({
                  ...productoEditando,
                  categoria: e.target.value,
                })
              }
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.nombre}>
                  {categoria.nombre}
                </option>
              ))}
            </select>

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
      {mostrarCobro && mesaActual && (
        <div className="modal-fondo">
          <div className="modal">
            <button
              className="cerrar-modal"
              onClick={() => {
                setMostrarCobro(false);
                setModoCobro(null);
                setMetodoPago(null);
                setProductosSeleccionados([]);
                setCantidadesSeparadas({});
                setMetodoPagoSeparado(null);
              }}
            >
              ✕
            </button>

            <h2>💰 Cobrar {mesaActual.nombre}</h2>

            <div style={{ textAlign: "center", marginBottom: "24px" }}>
              <span>Total a cobrar</span>
              <h1 style={{ margin: "8px 0" }}>
                ${totalPedido(mesaActual.pedido).toLocaleString("es-CL")}
              </h1>
            </div>

            {!modoCobro && (
              <div style={{ display: "grid", gap: "14px" }}>
                <button
                  className="btn-agregar"
                  onClick={() => setModoCobro("total")}
                  style={{ padding: "18px" }}
                >
                  💳 COBRAR TODO
                </button>

                <button
                  className="btn-secundario"
                  onClick={() => {
                    setModoCobro("separar");
                    setProductosSeleccionados([]);
                    setCantidadesSeparadas({});
                    setMetodoPagoSeparado(null);
                  }}
                  style={{ padding: "18px" }}
                >
                  ✂️ SEPARAR CUENTA
                </button>
              </div>
            )}

            {modoCobro === "total" && (
              <div>
                <h3 style={{ textAlign: "center" }}>💳 Cobrar todo</h3>

                <div style={{ display: "grid", gap: "10px", marginTop: "16px" }}>
                  {[
                    ["efectivo", "💵 EFECTIVO"],
                    ["tarjeta", "💳 TARJETA"],
                    ["transferencia", "📱 TRANSFERENCIA"],
                    ["mixto", "🔀 PAGO MIXTO"],
                  ].map(([valor, etiqueta]) => (
                    <button
                      key={valor}
                      className={
                        metodoPago === valor
                          ? "btn-agregar"
                          : "btn-secundario"
                      }
                      onClick={() => seleccionarMetodoPago(valor)}
                      style={{ padding: "14px" }}
                    >
                      {etiqueta}
                    </button>
                  ))}
                </div>

                {metodoPago && (
                  <div
                    style={{
                      marginTop: "20px",
                      padding: "14px",
                      borderRadius: "10px",
                      textAlign: "center",
                    }}
                  >
                    <strong>
                      Método seleccionado:{" "}
                      {metodoPago === "efectivo" && "💵 Efectivo"}
                      {metodoPago === "tarjeta" && "💳 Tarjeta"}
                      {metodoPago === "transferencia" && "📱 Transferencia"}
                      {metodoPago === "mixto" && "🔀 Pago mixto"}
                    </strong>

                    <button
                      className="btn-agregar"
                      onClick={confirmarPagoTotal}
                      style={{
                        width: "100%",
                        marginTop: "14px",
                        padding: "16px",
                      }}
                    >
                      ✅ CONFIRMAR PAGO $
                      {totalPedido(mesaActual.pedido).toLocaleString("es-CL")}
                    </button>
                  </div>
                )}

                <button
                  className="btn-secundario"
                  onClick={() => {
                    setModoCobro(null);
                    setMetodoPago(null);
                  }}
                  style={{ width: "100%", marginTop: "14px" }}
                >
                  ← Volver
                </button>
              </div>
            )}

            {modoCobro === "separar" && (
              <div>
                <h3 style={{ textAlign: "center" }}>✂️ Separar cuenta</h3>
                <p style={{ textAlign: "center" }}>
                  Selecciona los productos que paga esta cuenta.
                </p>

                <div
                  style={{
                    display: "grid",
                    gap: "8px",
                    marginTop: "14px",
                    maxHeight: "300px",
                    overflowY: "auto",
                  }}
                >
                  {mesaActual.pedido.map((item, index) => {
                    const seleccionada = cantidadesSeparadas[index] || 0;
                    const maximo = item.cantidad || 1;

                    return (
                      <div
                        key={`${item.id || item.nombre}-${index}`}
                        style={{
                          padding: "12px",
                          border: "1px solid #ddd",
                          borderRadius: "10px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: "10px",
                            alignItems: "center",
                          }}
                        >
                          <div>
                            <strong>{item.nombre}</strong>
                            <div style={{ fontSize: "14px", opacity: 0.8 }}>
                              Disponibles: {maximo} × $
                              {item.precio.toLocaleString("es-CL")}
                            </div>
                          </div>

                          <div style={{ textAlign: "right" }}>
                            <strong>
                              $
                              {(item.precio * maximo).toLocaleString("es-CL")}
                            </strong>
                          </div>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: "14px",
                            marginTop: "10px",
                          }}
                        >
                          <button
                            className="btn-secundario"
                            onClick={() =>
                              cambiarCantidadSeparada(index, -1)
                            }
                          >
                            −
                          </button>

                          <strong style={{ minWidth: "70px", textAlign: "center" }}>
                            Paga: {seleccionada}
                          </strong>

                          <button
                            className="btn-agregar"
                            onClick={() =>
                              cambiarCantidadSeparada(index, 1)
                            }
                            disabled={seleccionada >= maximo}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {totalUnidadesSeleccionadas() > 0 && (
                  <>
                    <h3
                      style={{
                        textAlign: "center",
                        marginTop: "18px",
                      }}
                    >
                      Total cuenta: $
                      {totalSeleccionSeparada().toLocaleString("es-CL")}
                    </h3>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "8px",
                      }}
                    >
                      {[
                        ["efectivo", "💵 Efectivo"],
                        ["tarjeta", "💳 Tarjeta"],
                        ["transferencia", "📱 Transferencia"],
                        ["mixto", "🔀 Mixto"],
                      ].map(([valor, etiqueta]) => (
                        <button
                          key={valor}
                          className={
                            metodoPagoSeparado === valor
                              ? "btn-agregar"
                              : "btn-secundario"
                          }
                          onClick={() =>
                            setMetodoPagoSeparado(valor)
                          }
                          style={{ padding: "12px" }}
                        >
                          {etiqueta}
                        </button>
                      ))}
                    </div>

                    {metodoPagoSeparado && (
                      <button
                        className="btn-agregar"
                        onClick={confirmarPagoSeparado}
                        style={{
                          width: "100%",
                          marginTop: "14px",
                          padding: "16px",
                        }}
                      >
                        ✅ COBRAR ESTA CUENTA $
                        {totalSeleccionSeparada().toLocaleString("es-CL")}
                      </button>
                    )}
                  </>
                )}

                <button
                  className="btn-secundario"
                  onClick={() => {
                    setModoCobro(null);
                    setProductosSeleccionados([]);
                    setCantidadesSeparadas({});
                    setMetodoPagoSeparado(null);
                  }}
                  style={{ width: "100%", marginTop: "14px" }}
                >
                  ← Volver
                </button>
              </div>
            )}
          </div>
        </div>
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