/**
 * Encode an identifier so that it stays a single segment of the URL.
 * @param {string|number} value - The identifier.
 * @throws {Error} If the identifier would target another resource.
 * @returns {string}
 */
function pathSegment(value) {
    const segment = String(value ?? '');
    if (['', '.', '..'].includes(segment)) {
        throw new Error("The identifier is required and must be valid.");
    }
    return encodeURIComponent(segment);
}

module.exports = pathSegment;
