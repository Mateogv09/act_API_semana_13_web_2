'use client'; 


import { useEffect, useState } from "react";


const API_URL = 'https://68dc87967cd1948060aa954a.mockapi.io/comments'; 


interface Comment {
  id: string;
  publicacion_id: number;
  usuario_id: number;
  contenido: string;
  fecha: number;
}


interface FetchState {
    comments: Comment[];
    loading: boolean;
    error: string | null;
}


export default function Home() {
    
    
    const [fetchState, setFetchState] = useState<FetchState>({
        comments: [],
        loading: true,
        error: null,
    });

    
    const [newContent, setNewContent] = useState('');
    const [commentId, setCommentId] = useState(''); 
    const [crudMessage, setCrudMessage] = useState('');


    const fetchComments = async () => {
        setFetchState(prev => ({ ...prev, loading: true, error: null }));
        try {
            const res = await fetch(API_URL);

            if (!res.ok) {
                throw new Error(`Error HTTP: ${res.status}`);
            }
            
            const comments: Comment[] = await res.json();
            
            setFetchState({
                comments: comments,
                loading: false,
                error: null,
            });

        } catch (err: any) {
            console.error("Error al obtener los comentarios:", err);
            setFetchState({
                comments: [],
                loading: false,
                error: `Fallo de conexión: ${err.message}`,
            });
        }
    };
    
    
    useEffect(() => {
        fetchComments();
    }, []); 

   
    const handleCreate = async () => {
        if (!newContent) { setCrudMessage('El contenido no puede estar vacío.'); return; }
        setCrudMessage('Creando...');
        try {
            const payload = {
                contenido: newContent,
                publicacion_id: 10, 
                usuario_id: 5,
                fecha: Date.now() / 1000, 
            };
            const res = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            if (res.ok) {
                setCrudMessage('✅ Comentario creado exitosamente.');
                setNewContent('');
                fetchComments(); 
            } else {
                setCrudMessage(`❌ Error POST: ${res.status}`);
            }
        } catch (e) { setCrudMessage('Error de red al crear.'); }
    };

    // --- U (UPDATE/PUT) ---
    const handleUpdate = async () => {
        if (!commentId || !newContent) { setCrudMessage('Necesitas ID y Contenido para actualizar.'); return; }
        setCrudMessage('Actualizando...');
        try {
            const payload = { contenido: newContent };
            const res = await fetch(`${API_URL}/${commentId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            if (res.ok) {
                setCrudMessage(`✅ Comentario ${commentId} actualizado.`);
                fetchComments(); 
            } else {
                setCrudMessage(`❌ Error PUT: ${res.status}`);
            }
        } catch (e) { setCrudMessage('Error de red al actualizar.'); }
    };

    // --- D (DELETE/DELETE) ---
    const handleDelete = async () => {
        if (!commentId) { setCrudMessage('Necesitas ID para borrar.'); return; }
        setCrudMessage('Borrando...');
        try {
            const res = await fetch(`${API_URL}/${commentId}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                setCrudMessage(`✅ Comentario ${commentId} eliminado.`);
                setCommentId('');
                fetchComments(); 
            } else {
                setCrudMessage(`❌ Error DELETE: ${res.status}`);
            }
        } catch (e) { setCrudMessage('Error de red al borrar.'); }
    };


   
    
    if (fetchState.loading) {
        return (
            <main className="p-10 max-w-4xl mx-auto text-center min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-xl text-indigo-600 font-semibold">Cargando comentarios...</p>
            </main>
        );
    }

    if (fetchState.error) {
        return (
            <main className="p-10 max-w-4xl mx-auto text-center bg-gray-50 min-h-screen">
                <h1 className="text-3xl text-red-600 font-bold mb-4">Error de Conexión</h1>
                <p className="text-red-500 mb-6">{fetchState.error}</p>
                <button 
                    onClick={fetchComments} 
                    className="px-4 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition"
                >
                    Reintentar Carga
                </button>
            </main>
        );
    }

    return (
        <main className="p-8 max-w-5xl mx-auto font-sans bg-gray-50 min-h-screen">
            <h1 className="text-4xl font-extrabold text-center mb-8 text-indigo-700 border-b pb-2">
                 CRUD de Comentarios (Frontend)
            </h1>

            {/* --- SECCIÓN DE ACCIONES CRUD --- */}
            <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-lg mb-8">
                <h2 className="text-2xl font-semibold mb-4 text-gray-800 border-b pb-2">Acciones (C, U, D)</h2>
                
                <div className="flex flex-wrap gap-3 mb-4 items-center">
                    <input
                        type="text"
                        placeholder="ID (Update/Delete)"
                        value={commentId}
                        onChange={(e) => setCommentId(e.target.value)}
                        className="p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 w-full md:w-32"
                    />
                    <input
                        type="text"
                        placeholder="Contenido (Create/Update)"
                        value={newContent}
                        onChange={(e) => setNewContent(e.target.value)}
                        className="p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 flex-grow"
                    />
                </div>
                
                <div className="flex flex-wrap gap-3">
                    <button 
                        onClick={handleCreate} 
                        className="px-4 py-2 bg-green-500 text-white rounded-lg shadow hover:bg-green-600 transition font-medium"
                    >
                        ➕ Crear 
                    </button>
                    <button 
                        onClick={handleUpdate} 
                        className="px-4 py-2 bg-yellow-500 text-gray-900 rounded-lg shadow hover:bg-yellow-600 transition font-medium"
                    >
                        ✏️ Actualizar 
                    </button>
                    <button 
                        onClick={handleDelete} 
                        className="px-4 py-2 bg-red-600 text-white rounded-lg shadow hover:bg-red-700 transition font-medium"
                    >
                        🗑️ Borrar 
                    </button>
                </div>

                {crudMessage && <p className={`mt-3 font-semibold ${crudMessage.includes('✅') ? 'text-green-600' : 'text-red-600'}`}>{crudMessage}</p>}
            </div>


           
            <h2 className="text-2xl font-semibold mb-6 text-gray-800">
                Lista de Comentarios ({fetchState.comments.length})
            </h2>

            {fetchState.comments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {fetchState.comments.map((comment) => (
                        <div 
                            key={comment.id} 
                            className="p-5 border border-gray-100 rounded-xl shadow-md bg-white hover:shadow-lg transition duration-300 relative"
                        >
                            <span className="absolute top-2 right-4 text-sm font-bold text-indigo-500">ID: {comment.id}</span>
                            <p className="text-gray-700 text-lg font-medium italic mb-3">
                                "{comment.contenido}"
                            </p>
                            <div className="text-xs text-gray-500 border-t pt-2">
                                <p><strong>Publicación:</strong> {comment.publicacion_id}</p>
                                <p><strong>Usuario:</strong> {comment.usuario_id}</p>
                            </div>
                           
                            <button 
                                onClick={() => { setCommentId(comment.id); setNewContent(comment.contenido); setCrudMessage(`Cargado comentario ${comment.id} para edición.`); }}
                                className="mt-3 px-3 py-1 text-xs bg-indigo-500 text-white rounded hover:bg-indigo-600 transition"
                            >
                                Cargar para Editar
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-center text-gray-500 text-lg mt-8 border p-4 bg-yellow-50 rounded-lg">
                    ❌ La lista de comentarios está vacía. Crea uno nuevo para empezar.
                </p>
            )}
        </main>
    );
}