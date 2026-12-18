/** Translate stock report labels without changing market data or calculation logic. */
(function () {
    const dictionary = window.STOCK_REPORT_TRANSLATIONS;
    if (!dictionary) return;
    const phrases = Object.keys(dictionary).filter(key => key.includes(" ") && key.length > 12)
        .sort((a,b) => b.length-a.length);
    const ignored = "script, style, tbody td.c-ticker, tbody td.c-name, #panel-title, svg";
    const seen = new WeakMap();
    function localize(value) {
        const trimmed = value.trim();
        if (!trimmed) return value;
        let result = dictionary[trimmed];
        if (result === undefined) {
            result=trimmed;
            for (const phrase of phrases) {
                if (result.includes(phrase)) result = result.split(phrase).join(dictionary[phrase]);
            }
        }
        return result===trimmed ? value : value.replace(trimmed,result);
    }
    function visit(node) {
        if(node.nodeType===Node.TEXT_NODE) {
            if(node.parentElement?.closest(ignored) || seen.get(node)===node.nodeValue) return;
            const value=localize(node.nodeValue);
            if(value!==node.nodeValue) node.nodeValue=value;
            seen.set(node,value);
            return;
        }
        if(node.nodeType!==Node.ELEMENT_NODE || node.closest(ignored)) return;
        for(const attribute of ["placeholder","aria-label","title","data-label"]) {
            const value=node.getAttribute(attribute);
            if(value && dictionary[value]) node.setAttribute(attribute,dictionary[value]);
        }
        for(const child of node.childNodes) visit(child);
    }
    visit(document.body);
    new MutationObserver(records => records.forEach(record => {
        if(record.type==="characterData") visit(record.target);
        else for(const child of record.addedNodes) visit(child);
    })).observe(document.body,{subtree:true, childList:true, characterData:true});
})();
