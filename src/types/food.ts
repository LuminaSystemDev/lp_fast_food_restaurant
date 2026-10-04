export interface Alimento{
    nombre: string;
    categoria: string;
    precio: number | string;
    descripcion: string;
    imagen: string;
    etiquetas?: string[];
}

export interface foodData {
    alimentos: Alimento[];
}