
function getUpperCase(text) {
    return text.toUpperCase()
}

function getLowerCase(text) {
    return text.toLowerCase()
}

function getSentenceCase(text) {
    const maj = getUpperCase(text.charAt(0))
    const other = getLowerCase(text.slice(1));
    return maj+other;
}

function getProperCase(text) {
    const words = text.split(' ')
    let final = '';
    let i = 0;

    words.forEach(element => {
        final = final + getSentenceCase(element)
        if (i < words.length - 1) {
            final = final + " "
        } 
        i=i+1;    
    });
    
    return final;
}

module.exports = {
    getLowerCase,
    getUpperCase,
    getSentenceCase,
    getProperCase
}