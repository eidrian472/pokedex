import { useState } from 'react';

export default function Pokemon() {
  
  const [texto, setTexto] = useState('');         
  const [datos, setDatos] = useState(null);       
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);      
  const [descripcion, setDescripcion] = useState(''); 
  const [infoTipos, setInfoTipos] = useState([]);

  const procesarDebilidades = () => {
    if (!infoTipos.length) return { debil: [], resiste: [], inmune: [] };
    
    const debilidades = {}; 
    
    infoTipos.forEach(tipoInfo => {
 
        tipoInfo.damage_relations.double_damage_from.forEach(d => debilidades[d.name] = (debilidades[d.name] || 1) * 2);
        
        tipoInfo.damage_relations.half_damage_from.forEach(d => debilidades[d.name] = (debilidades[d.name] || 1) * 0.5);
        
        tipoInfo.damage_relations.no_damage_from.forEach(d => debilidades[d.name] = 0);
    });

    const debil = Object.keys(debilidades).filter(t => debilidades[t] > 1);
    const resiste = Object.keys(debilidades).filter(t => debilidades[t] < 1 && debilidades[t] > 0);
    const inmune = Object.keys(debilidades).filter(t => debilidades[t] === 0);

    return { debil, resiste, inmune };
  };
  const buscar = async () => {
    
    setError(null);
    setDatos(null);
    setInfoTipos([]);
    setDescripcion('');
    setCargando(true); 

    const inicio = Date.now();
    const espera = 2000;
    
    while (Date.now() < inicio + espera) {
        
    }

    try {
        const url = `https://pokeapi.co/api/v2/pokemon/${texto.toLowerCase()}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('No encontrado. Verifica el nombre o ID.');
        const info = await res.json();
        setDatos(info); 

        const resEspecie = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${info.id}`);
        const infoEspecie = await resEspecie.json();
        
        const textoDescripcion = infoEspecie.flavor_text_entries.find(
            (entry) => entry.language.name === 'es'
        )?.flavor_text.replace(/(\n|\f)/g, ' ') || "Sin descripción disponible.";

        setDescripcion(textoDescripcion);
        
        const peticionesTipo = info.types.map(async (tipo) => {
            const resTipo = await fetch(tipo.type.url);
            return resTipo.json(); 
        });

        const resultadosTipos = await Promise.all(peticionesTipo);
        setInfoTipos(resultadosTipos);

    } catch (err) {
        setError(err.message);
    } finally {
        setCargando(false);
    }
  };

  const { debil, resiste, inmune } = procesarDebilidades();

  return (
    <div className="pokedex-frame">
        <header className="pokedex-header">
            <h1 className="header-title">BUSCADOR POKÉDEX</h1>
        </header>
        
        <div className="list-container">
            
            <input
              type="text"
              placeholder="Nombre o ID"
              value={texto}
              onChange={(e) => setTexto(e.target.value)} 
            />
            <button onClick={buscar} disabled={cargando}>
                Buscar
            </button>
            <hr />
            
            {cargando && <div className="cargando"><h1>Cargando (WHILE)...</h1></div>}
            
            {error && <div className="error"><h2>Error:</h2> <p>{error}</p></div>}
            
            {datos && (
                <div className="detail-frame">
                    <div className="detail-header">
                        <h2 className="header-title">{datos.name.toUpperCase()}</h2>
                        <span className="card-number">#{datos.id}</span>
                    </div>

                    <div className="detail-content-wrapper">
                        
                        <div className="sprite-type-area">
                            <img 
                                src={datos.sprites.other["official-artwork"].front_default} 
                                alt={datos.name} 
                                className="detail-pokemon-sprite" 
                            />
                            
                            <div className="type-container">
                                <h3>Tipos:</h3>
                                {datos.types.map((itemTipo) => (
                                    <span 
                                        key={itemTipo.type.name} 
                                        className={`type-tag type-${itemTipo.type.name}`}
                                    >
                                        {itemTipo.type.name.toUpperCase()}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {descripcion && (
                            <p className="description-text">
                                {descripcion}
                            </p>
                        )}
                        
                        <div className="info-grid">
                            <div className="grid-item">
                                <span className="label">Altura</span>
                                <span className="value">{(datos.height * 0.1).toFixed(1)} m</span>
                            </div>
                            <div className="grid-item">
                                <span className="label">Peso</span>
                                <span className="value">{(datos.weight * 0.1).toFixed(1)} kg</span>
                            </div>
                            <div className="grid-item">
                                <span className="label">Habilidad</span>
                                <span className="value">
                                    {datos.abilities[0].ability.name.toUpperCase()}
                                </span>
                            </div>
                        </div>

                        <h3 className="stats-heading">DEBILIDADES / FORTALEZAS</h3>
                        
                        {debil.length > 0 && (
                            <div className="stat-bar-row">
                                <div className="stat-name">DEBIL:</div>
                                <div className="type-container">
                                    {debil.map(t => (
                                        <span key={t} className={`type-tag type-${t}`}>{t.toUpperCase()}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        {resiste.length > 0 && (
                            <div className="stat-bar-row">
                                <div className="stat-name">RESISTE:</div>
                                <div className="type-container">
                                    {resiste.map(t => (
                                        <span key={t} className={`type-tag type-${t}`}>{t.toUpperCase()}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {inmune.length > 0 && (
                            <div className="stat-bar-row">
                                <div className="stat-name">INMUNE:</div>
                                <div className="type-container">
                                    {inmune.map(t => (
                                        <span key={t} className={`type-tag type-${t}`}>{t.toUpperCase()}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                    </div>
                </div>
            )}
        </div>
    </div>
  );
}