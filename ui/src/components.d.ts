interface GameRender {
    destroyed: boolean
    pause(): void
    resume(): void
    resize(width: number, height: number): void
    resizeByAspect(ratio: number): void
    destroy(keepCanvas?: boolean): void
    takePhoto(): Promise<Blob>
    render(): void
}

type ContactsData = {
    number: string
    name?: string
    firstname?: string
    lastname?: string
    avatar?: string
}

type PopUp = {
    title: string
    description?: string
    attachment?: { src: string }
    buttons: {
        title: string
        cb?: () => void
        disabled?: boolean
        bold?: boolean
        color?: 'red' | 'blue'
    }[]
}

type Contextmenu = {
    title?: string
    buttons: {
        title: string
        color?: 'red' | 'blue'
        disabled?: boolean
        cb?: () => void
    }[]
}

type Settings = {
    locale: string
    name: string
    display: {
        brightness: number
        size: number
        theme: 'dark' | 'light'
        automatic: boolean
        frameColor?: string
    }
}

declare global {
    var components: {
        createGameRender: (canvas: HTMLCanvasElement) => GameRender
        setPopUp: (data: PopUp) => void
        setContextMenu: (data: Contextmenu) => void
        setFullscreenImage: (data: string) => void
        setHomeIndicatorVisible: (visible: boolean) => void
    }
    var fetchNui: <T>(eventName: string, data?: unknown, mockData?: T) => Promise<T>
    var useNuiEvent: <T>(eventName: string, cb: (data: T) => void) => void
    var getSettings: () => Promise<Settings>
    var onSettingsChange: (cb: (settings: Settings) => void) => void
    var setApp: (app: string | { name: string; data: any }) => void
    var sendNotification: (data: {
        title: string
        content?: string
        thumbnail?: string
        avatar?: string
        showAvatar?: boolean
        source?: number
    }) => void
    var settings: Settings
    var appName: string
    var resourceName: string
}

export {}
