const previewUrls = new Map<string, string>();
const requests = new Map<string, Promise<void>>();

export function preloadApplePreview(id: string) {
    let p = requests.get(id);
    if (!p) {
        p = fetch(`https://itunes.apple.com/lookup?id=${id}&country=PT`)
            .then((r) => r.json())
            .then((data) => {
                const url = data.results[0]?.previewUrl;
                if (url) previewUrls.set(id, url);
            })
            .catch(() => {});
        requests.set(id, p);
    }
    return p;
}

export const getPreviewUrl = (id?: string) => id ? previewUrls.get(id) : undefined;