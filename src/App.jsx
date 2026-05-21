import React, { useState, useEffect } from 'react'
import './App.css'

function App() {
  /* -----------------------------------------------------------
     1. ESTADOS Y PERSISTENCIA
  ----------------------------------------------------------- */
  const [productos, setProductos] = useState(() => {
    const guardados = localStorage.getItem('inventario_taller');
    return guardados ? JSON.parse(guardados) : [];
  });

  const [vista, setVista] = useState('dashboard');
  const [showModal, setShowModal] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [nombreInput, setNombreInput] = useState('');
  const [skuInput, setSkuInput] = useState('');
  const [editandoId, setEditandoId] = useState(null);

  useEffect(() => {
    localStorage.setItem('inventario_taller', JSON.stringify(productos));
  }, [productos]);

  /* -----------------------------------------------------------
     2. FUNCIONES LÓGICAS
  ----------------------------------------------------------- */
  const manejarEnvio = (e) => {
    e.preventDefault();
    if (editandoId) {
      setProductos(productos.map(p => p.id === editandoId ? { ...p, nombre: nombreInput, sku: skuInput } : p));
      setEditandoId(null);
    } else {
      setProductos([...productos, { id: Date.now(), nombre: nombreInput, sku: skuInput, cantidad: 0 }]);
    }
    setNombreInput(''); setSkuInput(''); setShowModal(false);
  };

  const cambiarCantidad = (id, delta) => {
    setProductos(productos.map(p => p.id === id ? { ...p, cantidad: Math.max(0, p.cantidad + delta) } : p));
  };

  const eliminarProducto = (id) => {
    if(window.confirm("¿Eliminar este repuesto?")) setProductos(productos.filter(p => p.id !== id));
  };

  const productosFiltrados = productos.filter(p => 
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) || 
    p.sku.toLowerCase().includes(busqueda.toLowerCase())
  );

  /* -----------------------------------------------------------
     3. RENDERIZADO (INTERFAZ RESPONSIVA)
  ----------------------------------------------------------- */
  return (
    <div className="container-fluid">
      <div className="row">
        
        {/* SIDEBAR: Se oculta en móviles y se vuelve menú lateral en PC */}
        <nav className="col-md-3 col-lg-2 d-none d-md-block sidebar vh-100 p-4 sticky-top bg-dark">
          <div className="d-flex align-items-center mb-5 text-white">
            <i className="bi bi-tools text-warning fs-3 me-2"></i>
            <h4 className="mb-0 fw-bold">Taller<span className="text-warning">Pro</span></h4>
          </div>
          <ul className="nav flex-column gap-2">
            <li className="nav-item">
              <button onClick={() => setVista('dashboard')} className={`btn w-100 text-start nav-link ${vista === 'dashboard' ? 'active text-white' : 'text-white-50'}`}>
                <i className="bi bi-speedometer2 me-2"></i> Dashboard
              </button>
            </li>
            <li className="nav-item">
              <button onClick={() => setVista('inventario')} className={`btn w-100 text-start nav-link ${vista === 'inventario' ? 'active text-white' : 'text-white-50'}`}>
                <i className="bi bi-box-seam me-2"></i> Inventario
              </button>
            </li>
          </ul>
        </nav>

        {/* MAIN CONTENT: Se adapta al ancho total en móviles */}
        <main className="col-12 col-md-9 col-lg-10 ms-sm-auto px-md-5 bg-light min-vh-100">
          
          {/* HEADER RESPONSIVO: Se apila en vertical en móviles */}
          <header className="d-flex flex-column flex-md-row justify-content-between align-items-md-center py-4 mb-4 border-bottom sticky-top bg-light">
            <div className="mb-3 mb-md-0">
              <h2 className="fw-bold mb-0">Gestión de Almacén</h2>
              <span className="badge bg-secondary">v1.0 Responsiva</span>
            </div>
            
            <div className="d-flex flex-column flex-sm-row gap-2 w-100 w-md-auto">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0"><i className="bi bi-search"></i></span>
                <input type="text" className="form-control border-start-0" placeholder="Buscar..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
              </div>
              <button className="btn btn-warning fw-bold text-nowrap" onClick={() => { setEditandoId(null); setNombreInput(''); setSkuInput(''); setShowModal(true); }}>
                <i className="bi bi-plus-lg me-1"></i> NUEVA PIEZA
              </button>
            </div>
          </header>

          {/* CONTENIDO SEGÚN VISTA */}
          <div className="animate__animated animate__fadeIn">
            {vista === 'dashboard' && (
              <div className="row g-3 mb-4">
                {/* TARJETAS: col-12 en móvil, col-md-6 en tablet */}
                <div className="col-12 col-md-6">
                  <div className="card shadow-sm border-0 border-start border-4 border-primary p-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <div><p className="text-muted small fw-bold mb-1">PRODUCTOS</p><h2 className="fw-bold mb-0">{productos.length}</h2></div>
                      <i className="bi bi-layers fs-1 text-primary opacity-25"></i>
                    </div>
                  </div>
                </div>
                <div className="col-12 col-md-6">
                  <div className="card shadow-sm border-0 border-start border-4 border-danger p-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <div><p className="text-muted small fw-bold mb-1">STOCK BAJO</p><h2 className="fw-bold mb-0 text-danger">{productos.filter(p => p.cantidad < 5).length}</h2></div>
                      <i className="bi bi-exclamation-octagon fs-1 text-danger opacity-25"></i>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TABLA: Siempre dentro de table-responsive para móviles */}
            <div className="card border-0 shadow-sm p-3 p-md-4">
              <h5 className="fw-bold mb-3">{vista === 'dashboard' ? 'Resumen Rápido' : 'Inventario Detallado'}</h5>
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light text-muted small">
                    <tr>
                      <th>PRODUCTO</th>
                      <th className="d-none d-lg-table-cell">SKU</th> {/* Oculto en móviles */}
                      <th className="text-center">STOCK</th>
                      <th className="text-end">ACCIONES</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productosFiltrados.map(p => (
                      <tr key={p.id}>
                        <td>
                          <div className="fw-bold">{p.nombre}</div>
                          <small className="text-muted d-lg-none">SKU: {p.sku}</small> {/* SKU visible solo en móvil bajo el nombre */}
                        </td>
                        <td className="d-none d-lg-table-cell"><code>{p.sku}</code></td>
                        <td className="text-center">
                          <div className="btn-group shadow-sm">
                            <button className="btn btn-white btn-sm border" onClick={() => cambiarCantidad(p.id, -1)}>-</button>
                            <span className="btn btn-light btn-sm fw-bold px-2 px-md-3 border-top border-bottom">{p.cantidad}</span>
                            <button className="btn btn-white btn-sm border" onClick={() => cambiarCantidad(p.id, 1)}>+</button>
                          </div>
                        </td>
                        <td className="text-end">
                          <button onClick={() => { setNombreInput(p.nombre); setSkuInput(p.sku); setEditandoId(p.id); setShowModal(true); }} className="btn btn-outline-primary btn-sm border-0 me-1"><i className="bi bi-pencil-square"></i></button>
                          <button onClick={() => eliminarProducto(p.id)} className="btn btn-outline-danger btn-sm border-0"><i className="bi bi-trash3"></i></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* MODAL RESPONSIVO */}
      {showModal && (
        <div className="modal d-block p-2" style={{backgroundColor: 'rgba(0,0,0,0.8)'}}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header bg-dark text-white p-3">
                <h5 className="fw-bold mb-0">{editandoId ? '🔧 Editar' : '📦 Nuevo'}</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={manejarEnvio}>
                <div className="modal-body p-4">
                  <input type="text" className="form-control form-control-lg mb-3" value={nombreInput} onChange={(e) => setNombreInput(e.target.value)} placeholder="Nombre del repuesto" required />
                  <input type="text" className="form-control form-control-lg mb-3" value={skuInput} onChange={(e) => setSkuInput(e.target.value)} placeholder="SKU / Código" required />
                  <button type="submit" className="btn btn-warning w-100 fw-bold py-3">GUARDAR EN SISTEMA</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App