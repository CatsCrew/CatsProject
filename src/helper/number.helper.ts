export class NumberHelper {
    public static formatTo2Number(value: number): string {
        return String(value + 1).padStart(2, '0');
    }
}
