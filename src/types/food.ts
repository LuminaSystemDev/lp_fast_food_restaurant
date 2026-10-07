export interface Alimento{
    nombre: string;
    categoria: string;
    precio: number | string;
    descripcion: string;
    imagen: string;
    etiquetas?: string[];
    disponibilidad?: "Disponible" | "Agotado";
}

export interface foodData {
    alimentos: Alimento[];
}