/* eslint-disable @typescript-eslint/no-explicit-any */
export namespace AppJSX {
	export type Child = string | number | boolean | null | undefined | Node | Child[];
	export type Props = { [key: string]: any };

	export function h(
		tag: string | ((props: Props, children: Child[]) => Node),
		props: Props | null,
		...children: Child[]
	): Node {
		props = props || {};
		const childNodes = children.flat(Infinity) as (Node | string | number | boolean)[];

		if (typeof tag === "function") {
			return tag(props, childNodes as any[]);
		}

		const element = document.createElement(tag);

		for (const key in props) {
			if (key === "style" && typeof props[key] === "object") {
				Object.assign(element.style, props[key]);
			} else if (key.startsWith("on") && typeof props[key] === "function") {
				const eventName = key.substring(2).toLowerCase();
				element.addEventListener(eventName, props[key]);
			} else if (key === "className") {
				element.setAttribute("class", props[key]);
			} else if (key === "innerHTML") {
				element.innerHTML = props[key];
			} else if (props[key] !== null && props[key] !== undefined && props[key] !== false) {
				element.setAttribute(key, String(props[key]));
			}
		}

		childNodes.forEach((child) => {
			if (child === null || child === undefined || child === false) return;
			if (child instanceof Node) {
				element.appendChild(child);
			} else {
				element.appendChild(document.createTextNode(String(child)));
			}
		});

		return element;
	}

	export function Fragment(_: Props, children: Child[]): DocumentFragment {
		const fragment = document.createDocumentFragment();
		const childNodes = children.flat(Infinity);
		childNodes.forEach((child) => {
			if (child === null || child === undefined || child === false) return;
			if (child instanceof Node) {
				fragment.appendChild(child);
			} else {
				fragment.appendChild(document.createTextNode(String(child)));
			}
		});
		return fragment;
	}
}

// Global type declarations for TSX
declare global {
	// eslint-disable-next-line @typescript-eslint/no-namespace
	namespace JSX {
		interface IntrinsicElements {
			[elemName: string]: any;
		}
	}
}
