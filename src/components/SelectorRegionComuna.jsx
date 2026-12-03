import { useEffect, useState } from "react";
import Campo from "./Campo.jsx";
import { regionesApi } from "../services/api.js";

/* Dos selects encadenados: al elegir la región se cargan sus comunas desde la API. */
export default function SelectorRegionComuna({ regionId, comunaId, onCambiar, errores = {} }) {
    const [regiones, setRegiones] = useState([]);
    const [comunas, setComunas] = useState([]);

    useEffect(() => {
        regionesApi.listar().then(setRegiones).catch(() => setRegiones([]));
    }, []);

    useEffect(() => {
        if (!regionId) {
            setComunas([]);
            return;
        }
        regionesApi.comunas(regionId).then(setComunas).catch(() => setComunas([]));
    }, [regionId]);

    return (
        <div className="row">
            <div className="col-md-6">
                <Campo id="regionId" etiqueta="Región" value={regionId ?? ""} error={errores.regionId}
                    opciones={regiones.map((r) => ({ valor: r.id, texto: r.nombre }))}
                    onChange={(e) => onCambiar({ regionId: e.target.value, comunaId: "" })} />
            </div>
            <div className="col-md-6">
                <Campo id="comunaId" etiqueta="Comuna" value={comunaId ?? ""} error={errores.comunaId} disabled={!regionId}
                    opciones={comunas.map((c) => ({ valor: c.id, texto: c.nombre }))}
                    onChange={(e) => onCambiar({ regionId, comunaId: e.target.value })} />
            </div>
        </div>
    );
}
