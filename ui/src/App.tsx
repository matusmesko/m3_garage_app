import { useEffect, useState } from 'react'
import './App.css'

const devMode = !window?.['invokeNative']

type VehicleStatus = 'garage' | 'out' | 'impound'

type Vehicle = {
    id: number
    plate: string
    vin?: string
    model: number
    vtype?: string
    label: string
    owner: string
    isGroup: boolean
    status: VehicleStatus
    blocked?: boolean
    garage: string
    garageLabel?: string
    garageCoords?: { x: number; y: number }
}

const STATUS: Record<VehicleStatus, { label: string; color: string }> = {
    garage: { label: 'In garage', color: '#34c759' },
    out: { label: 'Out in the world', color: '#ff9f0a' },
    impound: { label: 'Impounded', color: '#ff453a' }
}

const MOCK: Vehicle[] = [
    { id: 1, plate: '7834QUU3', vin: 'WOLSMT0CLN13SKF8V', model: 0, vtype: 'automobile', label: 'Police Dominator GSX', owner: 'Los Santos Police Department', isGroup: true, status: 'garage', garage: 'main', garageLabel: 'Garage #6520', garageCoords: { x: 215.8, y: -810.2 } },
    { id: 2, plate: '36A14KD2', vin: 'K8523BQ3TKQV93KOJ', model: 0, vtype: 'bike', label: 'Akuma', owner: 'Luca White', isGroup: false, status: 'out', garage: 'main', garageLabel: 'Garage #6520', garageCoords: { x: 215.8, y: -810.2 } },
    { id: 3, plate: 'XA3736PX', vin: '1I4V7R47ZVCWUAW2Q', model: 0, vtype: 'boat', label: 'Suntrap', owner: 'Luca White', isGroup: false, status: 'garage', garage: '8090', garageLabel: 'Garage #8090', garageCoords: { x: -1096.0, y: -847.7 } },
    { id: 4, plate: 'LX99K2P1', vin: 'Z9D2VVK47ZVCWUAW2', model: 0, vtype: 'plane', label: 'Luxor', owner: 'Luca White', isGroup: false, status: 'impound', garage: 'main', garageLabel: 'Garage #6520', garageCoords: { x: 215.8, y: -810.2 } },
    { id: 5, plate: 'BLK0CK99', vin: 'A9D2VVK47ZVCWUAW2', model: 0, vtype: 'automobile', label: 'Sultan RS', owner: 'Luca White', isGroup: false, status: 'garage', blocked: true, garage: 'main', garageLabel: 'Garage #6520', garageCoords: { x: 215.8, y: -810.2 } }
]

function callNui<T>(event: string, data: unknown, mock: T): Promise<T> {
    if (typeof fetchNui === 'undefined') return Promise.resolve(mock)
    return fetchNui<T>(event, data)
}

const App = () => {
    const [vehicles, setVehicles] = useState<Vehicle[]>([])
    const [selected, setSelected] = useState<Vehicle | null>(null)
    const [loading, setLoading] = useState(true)
    const [usePolice, setUsePolice] = useState(true)

    const load = () => {
        setLoading(true)
        callNui<Vehicle[]>('getVehicles', {}, MOCK).then((data) => {
            setVehicles(Array.isArray(data) ? data : [])
            setLoading(false)
        })
    }

    useEffect(() => {
        if (devMode) {
            document.body.style.visibility = 'visible'
            document.documentElement.dataset.theme = 'dark'
        }

        if (typeof getSettings !== 'undefined') {
            getSettings().then((s) => (document.documentElement.dataset.theme = s.display.theme))
            if (typeof onSettingsChange !== 'undefined') {
                onSettingsChange((s) => (document.documentElement.dataset.theme = s.display.theme))
            }
        }

        if (typeof useNuiEvent !== 'undefined') {
            useNuiEvent('refresh', () => {
                setSelected(null)
                load()
            })
        }

        callNui<{ usePolice?: boolean }>('getConfig', {}, { usePolice: true }).then((c) => {
            if (c && typeof c.usePolice === 'boolean') setUsePolice(c.usePolice)
        })

        load()
    }, [])

    return (
        <div className="dev-wrapper">
            <div className="app">
                <div key={selected ? 'detail' : 'list'} className={'view ' + (selected ? 'view-forward' : 'view-back')}>
                    {selected ? (
                        <Detail vehicle={selected} onBack={() => setSelected(null)} usePolice={usePolice} />
                    ) : (
                        <List vehicles={vehicles} loading={loading} onSelect={setSelected} onRefresh={load} usePolice={usePolice} />
                    )}
                </div>
            </div>
        </div>
    )
}

const svgProps = {
    viewBox: '0 0 24 24',
    width: 22,
    height: 22,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const
}

const CarIcon = () => (
    <svg {...svgProps}>
        <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
        <circle cx="7" cy="17" r="2" />
        <path d="M9 17h6" />
        <circle cx="17" cy="17" r="2" />
    </svg>
)

const BikeIcon = () => (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
        <path d="M19.44 9.03 15.41 5H11v2h3.59l2 2H5c-2.8 0-5 2.2-5 5s2.2 5 5 5c2.46 0 4.45-1.69 4.9-4h1.65l2.77-2.77c-.21.54-.32 1.14-.32 1.77 0 2.8 2.2 5 5 5s5-2.2 5-5c0-2.79-2.21-4.97-4.56-4.97zM7.82 15C7.4 16.15 6.28 17 5 17c-1.63 0-3-1.37-3-3s1.37-3 3-3c1.28 0 2.4.85 2.82 2H5v2h2.82zM19 17c-1.63 0-3-1.37-3-3s1.37-3 3-3 3 1.37 3 3-1.37 3-3 3z" />
    </svg>
)

const BoatIcon = () => (
    <svg {...svgProps}>
        <path d="M22 18H2a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4Z" />
        <path d="M21 14 10 2 3 14h18Z" />
        <path d="M10 2v16" />
    </svg>
)

const PlaneIcon = () => (
    <svg {...svgProps}>
        <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
    </svg>
)

const HeliIcon = () => (
    <svg width="18" height="15" viewBox="0 0 18 15" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5.50042 0C5.0848 0 4.75042 0.334375 4.75042 0.75C4.75042 1.16563 5.0848 1.5 5.50042 1.5H10.2504V3H3.35042L2.32542 1.76875C2.1848 1.6 1.9723 1.5 1.75042 1.5H0.750423C0.491048 1.5 0.250423 1.63437 0.112923 1.85625C-0.0245772 2.07812 -0.0370771 2.35313 0.0785479 2.5875L1.57855 5.5875C1.70667 5.84062 1.96605 6 2.25042 6H5.61917L8.86917 10.4719C9.34105 11.1188 10.091 11.5 10.891 11.5H13.2504C15.5973 11.5 17.5004 9.59687 17.5004 7.25C17.5004 4.90313 15.5973 3 13.2504 3H11.7504V1.5H16.5004C16.916 1.5 17.2504 1.16563 17.2504 0.75C17.2504 0.334375 16.916 0 16.5004 0H5.50042ZM11.7504 5H13.2504C14.4942 5 15.5004 6.00625 15.5004 7.25C15.5004 8.49375 14.4942 9.5 13.2504 9.5H11.7504V5ZM17.2504 12C16.8348 12 16.5004 12.3344 16.5004 12.75C16.5004 12.8875 16.3879 13 16.2504 13H7.75042C7.3348 13 7.00042 13.3344 7.00042 13.75C7.00042 14.1656 7.3348 14.5 7.75042 14.5H16.2504C17.216 14.5 18.0004 13.7156 18.0004 12.75C18.0004 12.3344 17.666 12 17.2504 12Z" fill="currentColor"/>
    </svg>
)

const LockIcon = () => (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
)

type TypeMeta = { color: string; Icon: () => JSX.Element }

const TYPES: Record<string, TypeMeta> = {
    automobile: { color: '#0a84ff', Icon: CarIcon },
    bike: { color: '#ff9f0a', Icon: BikeIcon },
    quadbike: { color: '#ff9f0a', Icon: BikeIcon },
    boat: { color: '#30b0c7', Icon: BoatIcon },
    submarine: { color: '#30b0c7', Icon: BoatIcon },
    heli: { color: '#ff375f', Icon: HeliIcon },
    blimp: { color: '#bf5af2', Icon: PlaneIcon },
    plane: { color: '#bf5af2', Icon: PlaneIcon }
}

const DEFAULT_TYPE: TypeMeta = { color: '#8e8e93', Icon: CarIcon }

const typeMeta = (vtype?: string): TypeMeta => (vtype && TYPES[vtype]) || DEFAULT_TYPE

const List = ({
    vehicles,
    loading,
    onSelect,
    onRefresh,
    usePolice
}: {
    vehicles: Vehicle[]
    loading: boolean
    onSelect: (v: Vehicle) => void
    onRefresh: () => void
    usePolice: boolean
}) => (
    <>
        <div className="header">
            <div className="header-title">Garage</div>
            <button className="refresh-btn" onClick={onRefresh} title="Refresh">
                ↻
            </button>
        </div>
        <div className="subtitle">{vehicles.length} {vehicles.length === 1 ? 'vehicle' : 'vehicles'}</div>

        <div className="list">
            {loading ? (
                <div className="empty">Loading…</div>
            ) : vehicles.length === 0 ? (
                <div className="empty">No vehicles</div>
            ) : (
                vehicles.map((v, i) => {
                    const meta = typeMeta(v.vtype)
                    return (
                    <button key={v.id} className="row" style={{ animationDelay: `${i * 0.04}s` }} onClick={() => onSelect(v)}>
                        <div className="row-icon" style={{ background: meta.color }}>
                            <meta.Icon />
                        </div>
                        <div className="row-main">
                            <div className="row-title">{v.label}</div>
                            <div className="row-sub">
                                {v.plate} · {v.owner}
                            </div>
                        </div>
                        {usePolice && v.blocked && (
                            <span style={{ display: 'flex', alignItems: 'center', color: '#ff453a', marginRight: 6 }} title="Blocked by police">
                                <LockIcon />
                            </span>
                        )}
                        <span className="dot" style={{ background: STATUS[v.status].color }} />
                        <span className="chevron">›</span>
                    </button>
                    )
                })
            )}
        </div>
    </>
)

const Detail = ({ vehicle, onBack, usePolice }: { vehicle: Vehicle; onBack: () => void; usePolice: boolean }) => {
    const st = STATUS[vehicle.status]
    const meta = typeMeta(vehicle.vtype)
    const canGps = vehicle.status === 'garage' && !!vehicle.garageCoords

    const setGps = () => {
        if (!vehicle.garageCoords) return
        callNui('setGps', vehicle.garageCoords, true)
        if (typeof sendNotification !== 'undefined') {
            sendNotification({ title: 'Garage', content: 'GPS set to ' + (vehicle.garageLabel || vehicle.garage) })
        }
    }

    return (
        <>
            <div className="header">
                <button className="back-btn" onClick={onBack}>
                    ‹ Back
                </button>
            </div>

            <div className="detail-hero">
                <div className="hero-icon" style={{ background: meta.color }}>
                    <meta.Icon />
                </div>
                <div className="hero-title">{vehicle.label}</div>
                <div className="hero-plate">{vehicle.plate}</div>
                <span className="badge" style={{ background: st.color }}>
                    {st.label}
                </span>
                {usePolice && vehicle.blocked && (
                    <span className="badge" style={{ background: '#ff453a', display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 8 }}>
                        <LockIcon /> Blocked by police
                    </span>
                )}
            </div>

            <div className="info-card">
                <Info label="Owner" value={vehicle.owner} />
                <Info label="VIN" value={vehicle.vin || '—'} />
                {canGps && (
                    <Info label="Garage" value={vehicle.garageLabel || vehicle.garage} />
                )}
                {usePolice && (
                    <Info label="Status" value={vehicle.blocked ? 'Blocked by police' : 'OK'} />
                )}
            </div>

            <button className="gps-btn" disabled={!canGps} onClick={setGps}>
                {canGps ? 'Set GPS to garage' : 'GPS available only when in garage'}
            </button>
        </>
    )
}

const Info = ({ label, value }: { label: string; value: string }) => (
    <div className="info-row">
        <span className="info-label">{label}</span>
        <span className="info-value">{value}</span>
    </div>
)

export default App
