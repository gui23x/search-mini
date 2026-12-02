const tokenize = (expression: string): string[] | null => {
  const normalized = expression
    .replace(/[×xX]/g, "*")
    .replace(/÷/g, "/")
    .replace(/,/g, ".");
  const tokens = normalized.match(/(?:\d+(?:\.\d*)?|\.\d+)|[+\-*/^()%]|\s+/g);

  if (!tokens || tokens.join("").replace(/\s/g, "") !== normalized.replace(/\s/g, "")) {
    return null;
  }

  const values = tokens.filter((token) => !/^\s+$/.test(token));
  return values.length <= 60 ? values : null;
};

const underOneThousandInEnglish = (value: number): string => {
  const ones = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
    "seventeen", "eighteen", "nineteen",
  ];
  const tens = [
    "", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety",
  ];

  if (value < 20) return ones[value];
  if (value < 100) {
    const remainder = value % 10;
    return `${tens[Math.floor(value / 10)]}${remainder ? `-${ones[remainder]}` : ""}`;
  }

  const remainder = value % 100;
  return `${ones[Math.floor(value / 100)]} hundred${remainder ? ` ${underOneThousandInEnglish(remainder)}` : ""}`;
};

const numberInEnglish = (value: number): string => {
  if (!Number.isFinite(value)) return String(value);
  const sign = value < 0 ? "minus " : "";
  const absoluteValue = Math.abs(value);
  const compactScales = [
    { value: 1e33, name: "decillion" },
    { value: 1e30, name: "nonillion" },
    { value: 1e27, name: "octillion" },
    { value: 1e24, name: "septillion" },
    { value: 1e21, name: "sextillion" },
    { value: 1e18, name: "quintillion" },
    { value: 1e15, name: "quadrillion" },
    { value: 1e12, name: "trillion" },
    { value: 1e9, name: "billion" },
    { value: 1e6, name: "million" },
  ];
  if (absoluteValue >= 1e36) {
    return `${sign}about ${absoluteValue.toExponential(2)}`;
  }
  const compactScale = compactScales.find(
    ({ value: scale }) => absoluteValue >= scale,
  );
  if (compactScale) {
    const scaledValue = Number(
      (absoluteValue / compactScale.value).toFixed(2),
    );
    return `${sign}about ${numberInEnglish(scaledValue)} ${compactScale.name}`;
  }
  const decimalValue = absoluteValue.toLocaleString("en-US", {
    useGrouping: false,
    maximumFractionDigits: 12,
  });
  const [integerString, decimalPart] = decimalValue.split(".");
  const integerPart = Number(integerString);
  const scales = ["", "thousand", "million", "billion", "trillion", "quadrillion"];
  let remainder = integerPart;
  let scaleIndex = 0;
  const groups: string[] = [];

  while (remainder > 0 && scaleIndex < scales.length) {
    const group = remainder % 1000;
    if (group) {
      const words = underOneThousandInEnglish(group);
      groups.unshift(scales[scaleIndex] ? `${words} ${scales[scaleIndex]}` : words);
    }
    remainder = Math.floor(remainder / 1000);
    scaleIndex += 1;
  }

  const integerWords =
    groups.length > 0
      ? groups.join(" ")
      : integerPart === 0
        ? "zero"
        : integerPart.toLocaleString("en-US");
  const decimalWords = decimalPart
    ? ` point ${decimalPart.split("").map((digit) => underOneThousandInEnglish(Number(digit))).join(" ")}`
    : "";
  return `${sign}${integerWords}${decimalWords}`;
};

export const calculateBasicMath = (expression: string): number | null => {
  if (expression.length > 120) return null;
  const tokens = tokenize(expression);
  if (!tokens) return null;

  let position = 0;
  const parsePrimary = (): number | null => {
    const token = tokens[position];
    if (token === "(") {
      position += 1;
      const value = parseAdditive();
      if (value === null || tokens[position] !== ")") return null;
      position += 1;
      return value;
    }

    if (!token || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) return null;
    position += 1;
    const value = Number(token);
    return Number.isFinite(value) ? value : null;
  };

  const parsePostfix = (): number | null => {
    let value = parsePrimary();
    if (value === null) return null;
    while (tokens[position] === "%") {
      position += 1;
      value /= 100;
    }
    return value;
  };

  const parsePower = (): number | null => {
    const value = parsePostfix();
    if (value === null) return null;
    if (tokens[position] !== "^") return value;
    position += 1;
    const exponent = parseUnary();
    if (exponent === null) return null;
    const result = value ** exponent;
    return Number.isFinite(result) ? result : null;
  };

  const parseUnary = (): number | null => {
    const token = tokens[position];
    if (token === "+" || token === "-") {
      position += 1;
      const value = parseUnary();
      return value === null ? null : token === "-" ? -value : value;
    }
    return parsePower();
  };

  const parseMultiplicative = (): number | null => {
    let value = parseUnary();
    if (value === null) return null;

    while (tokens[position] === "*" || tokens[position] === "/") {
      const operator = tokens[position];
      position += 1;
      const right = parseUnary();
      if (right === null || (operator === "/" && right === 0)) return null;
      value = operator === "*" ? value * right : value / right;
      if (!Number.isFinite(value)) return null;
    }
    return value;
  };

  const parseAdditive = (): number | null => {
    let value = parseMultiplicative();
    if (value === null) return null;

    while (tokens[position] === "+" || tokens[position] === "-") {
      const operator = tokens[position];
      position += 1;
      const right = parseMultiplicative();
      if (right === null) return null;
      value = operator === "+" ? value + right : value - right;
      if (!Number.isFinite(value)) return null;
    }
    return value;
  };

  const result = parseAdditive();
  return result !== null && position === tokens.length ? result : null;
};

export const describeBasicMathInEnglish = (
  expression: string,
  result: number,
): string | null => {
  const tokens = tokenize(expression);
  if (!tokens) return null;

  const words: string[] = [];
  for (const token of tokens) {
    if (/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) {
      words.push(numberInEnglish(Number(token)));
    } else if (token === "+") {
      words.push("plus");
    } else if (token === "-") {
      words.push("minus");
    } else if (token === "*") {
      words.push("times");
    } else if (token === "/") {
      words.push("divided by");
    } else if (token === "^") {
      words.push("to the power of");
    } else if (token === "%") {
      words.push("percent");
    } else if (token === "(") {
      words.push("open parenthesis");
    } else if (token === ")") {
      words.push("close parenthesis");
    }
  }

  return `${words.join(" ")} equals ${numberInEnglish(result)}`;
};

export const looksLikeMathExpression = (expression: string): boolean =>
  /[+\-*/^%×÷]|\d\s*[xX]\s*\d/.test(expression) &&
  /^[\d\s.,()+\-*/^%×÷xX]+$/.test(expression);
