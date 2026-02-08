// Mini Babel - Simple JSX Transformer
// Converts JSX to createElement calls

class JSXTransformer {
  constructor(pragma = 'MiniReact.createElement') {
    this.pragma = pragma;
  }

  // Main transform function
  transform(code) {
    let result = code;
    
    // Transform JSX tags to createElement calls
    // Match: <Tag props>children</Tag> or <Tag props />
    result = this.transformJSXTags(result);
    
    return result;
  }

  transformJSXTags(code) {
    let result = code;
    let changed = true;
    
    // Keep transforming until no more JSX tags found
    while (changed) {
      const before = result;
      result = this.transformOnce(result);
      changed = (before !== result);
    }
    
    return result;
  }

  transformOnce(code) {
    // Match self-closing tags: <Tag prop="value" />
    const selfClosingRegex = /<([A-Z][a-zA-Z0-9]*|\w+)\s*([^>]*?)\/>/g;
    code = code.replace(selfClosingRegex, (match, tagName, propsStr) => {
      const props = this.parseProps(propsStr);
      return `${this.pragma}("${tagName}", ${props})`;
    });

    // Match opening and closing tags: <Tag>...</Tag>
    // Work from innermost tags outward
    const tagRegex = /<([A-Z][a-zA-Z0-9]*|\w+)\s*([^>]*?)>(.*?)<\/\1>/gs;
    
    code = code.replace(tagRegex, (match, tagName, propsStr, children) => {
      const props = this.parseProps(propsStr);
      const childrenCode = this.parseChildren(children.trim());
      
      if (childrenCode) {
        return `${this.pragma}("${tagName}", ${props}, ${childrenCode})`;
      } else {
        return `${this.pragma}("${tagName}", ${props})`;
      }
    });

    return code;
  }

  parseProps(propsStr) {
    if (!propsStr || !propsStr.trim()) {
      return 'null';
    }

    const props = {};
    
    // Match prop="value" or prop={expression}
    const propRegex = /(\w+)=(?:{([^}]+)}|"([^"]*)")/g;
    let match;
    
    while ((match = propRegex.exec(propsStr)) !== null) {
      const [, name, jsValue, stringValue] = match;
      
      if (jsValue !== undefined) {
        // JavaScript expression: onClick={() => ...}
        props[name] = jsValue.trim();
      } else {
        // String value: className="box"
        props[name] = `"${stringValue}"`;
      }
    }

    if (Object.keys(props).length === 0) {
      return 'null';
    }

    // Build props object: { className: "box", onClick: () => {} }
    const propsStr2 = Object.entries(props)
      .map(([key, value]) => `${key}: ${value}`)
      .join(', ');
    
    return `{ ${propsStr2} }`;
  }

  parseChildren(children) {
    if (!children) {
      return '';
    }

    // Split by commas that aren't inside JSX tags or expressions
    // For now, just return the children as-is
    // (In a real implementation, we'd parse this more carefully)
    
    // Handle {expression} syntax
    children = children.replace(/{([^}]+)}/g, (match, expr) => {
      return expr.trim();
    });

    return children;
  }
}

// Advanced version with better parsing
class AdvancedJSXTransformer {
  constructor(pragma = 'MiniReact.createElement') {
    this.pragma = pragma;
    this.pos = 0;
    this.code = '';
  }

  transform(code) {
    this.code = code;
    this.pos = 0;
    
    let result = '';
    
    while (this.pos < this.code.length) {
      if (this.peek() === '<' && this.isJSXStart() && this.pos > 0) {
        // Check if we're not in a comparison (like x < 5)
        const prevChar = this.code[this.pos - 1];
        const isComparison = /[a-zA-Z0-9_]/.test(prevChar);
        
        if (!isComparison) {
          result += this.parseJSXElement();
        } else {
          result += this.code[this.pos++];
        }
      } else if (this.peek() === '<' && this.isJSXStart() && this.pos === 0) {
        result += this.parseJSXElement();
      } else {
        result += this.code[this.pos++];
      }
    }
    
    return result;
  }

  peek() {
    return this.code[this.pos];
  }

  advance() {
    return this.code[this.pos++];
  }

  isJSXStart() {
    // Check if this < starts a JSX tag
    const next = this.code[this.pos + 1];
    return next && (next.match(/[a-zA-Z]/) || next === '/');
  }

  parseJSXElement() {
    this.advance(); // consume <
    
    // Check for closing tag
    if (this.peek() === '/') {
      // This shouldn't happen at top level
      throw new Error('Unexpected closing tag');
    }

    // Parse tag name
    const tagName = this.parseTagName();
    
    // Parse attributes
    const props = this.parseAttributes();
    
    // Check for self-closing
    this.skipWhitespace();
    if (this.peek() === '/') {
      this.advance(); // consume /
      this.advance(); // consume >
      return `${this.pragma}("${tagName}", ${props})`;
    }

    this.advance(); // consume >

    // Parse children
    const children = this.parseChildren(tagName);

    // Build createElement call
    if (children.length === 0) {
      return `${this.pragma}("${tagName}", ${props})`;
    } else {
      return `${this.pragma}("${tagName}", ${props}, ${children.join(', ')})`;
    }
  }

  parseTagName() {
    let name = '';
    while (this.pos < this.code.length && /[a-zA-Z0-9]/.test(this.peek())) {
      name += this.advance();
    }
    return name;
  }

  parseAttributes() {
    const attrs = {};
    
    while (this.pos < this.code.length) {
      this.skipWhitespace();
      
      const ch = this.peek();
      if (ch === '>' || ch === '/') {
        break;
      }

      // Parse attribute name
      const name = this.parseAttributeName();
      
      this.skipWhitespace();
      
      if (this.peek() !== '=') {
        // Boolean attribute
        attrs[name] = 'true';
        continue;
      }

      this.advance(); // consume =
      this.skipWhitespace();

      // Parse value
      if (this.peek() === '"') {
        attrs[name] = this.parseStringValue();
      } else if (this.peek() === '{') {
        attrs[name] = this.parseExpressionValue();
      }
    }

    if (Object.keys(attrs).length === 0) {
      return 'null';
    }

    const propsStr = Object.entries(attrs)
      .map(([key, value]) => `${key}: ${value}`)
      .join(', ');
    
    return `{ ${propsStr} }`;
  }

  parseAttributeName() {
    let name = '';
    while (this.pos < this.code.length && /[a-zA-Z0-9-]/.test(this.peek())) {
      name += this.advance();
    }
    return name;
  }

  parseStringValue() {
    this.advance(); // consume opening "
    let value = '"';
    while (this.pos < this.code.length && this.peek() !== '"') {
      value += this.advance();
    }
    value += this.advance(); // consume closing "
    return value;
  }

  parseExpressionValue() {
    this.advance(); // consume {
    let value = '';
    let depth = 1;
    
    while (this.pos < this.code.length && depth > 0) {
      const ch = this.advance();
      if (ch === '{') depth++;
      if (ch === '}') depth--;
      if (depth > 0) value += ch;
    }
    
    return value;
  }

  parseChildren(tagName) {
    const children = [];
    let currentText = '';

    while (this.pos < this.code.length) {
      // Check for closing tag
      if (this.peek() === '<' && this.code.substr(this.pos, tagName.length + 3) === `</${tagName}>`) {
        // Found closing tag
        if (currentText.trim()) {
          children.push(`"${currentText.trim()}"`);
        }
        this.pos += tagName.length + 3; // skip </tagName>
        break;
      }

      // Check for nested JSX
      if (this.peek() === '<' && this.isJSXStart()) {
        if (currentText.trim()) {
          children.push(`"${currentText.trim()}"`);
          currentText = '';
        }
        children.push(this.parseJSXElement());
      }
      // Check for expression
      else if (this.peek() === '{') {
        if (currentText.trim()) {
          children.push(`"${currentText.trim()}"`);
          currentText = '';
        }
        this.advance(); // consume {
        let expr = '';
        let depth = 1;
        while (depth > 0) {
          const ch = this.advance();
          if (ch === '{') depth++;
          if (ch === '}') depth--;
          if (depth > 0) expr += ch;
        }
        children.push(expr);
      }
      // Regular text
      else {
        currentText += this.advance();
      }
    }

    if (currentText.trim()) {
      children.push(`"${currentText.trim()}"`);
    }

    return children;
  }

  skipWhitespace() {
    while (this.pos < this.code.length && /\s/.test(this.peek())) {
      this.pos++;
    }
  }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { JSXTransformer, AdvancedJSXTransformer };
}

if (typeof window !== 'undefined') {
  window.JSXTransformer = JSXTransformer;
  window.AdvancedJSXTransformer = AdvancedJSXTransformer;
}

