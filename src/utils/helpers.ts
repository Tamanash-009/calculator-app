export function formatNumber(numStr: string): string {
  if (numStr.includes('.') || numStr.includes('e')) {
    return numStr;
  }
  
  const num = parseInt(numStr, 10);
  if (isNaN(num)) return numStr;
  
  return num.toLocaleString('en-US');
}

export function getButtonSound(): string {
  return `data:audio/wav;base64,UklGRhwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfgAAABAAMAAMABAAEAAQAAAAA=
`;
}