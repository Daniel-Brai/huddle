export interface RenameRequest {
    current: string | null;
    fallback: string;
    save: (name: string) => void;
}
