export function displayName(name) {
    return name?.trim().replace(/^./u, letter => letter.toUpperCase()) || '';
}
