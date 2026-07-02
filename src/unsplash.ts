import { createApi } from "unsplash-js";

export type ImageOrientation = "landscape" | "portrait" | "squarish";

export type ImageColor =
  | "black_and_white"
  | "black"
  | "white"
  | "yellow"
  | "orange"
  | "red"
  | "purple"
  | "magenta"
  | "green"
  | "teal"
  | "blue";

export interface SearchImagesParams {
  query: string;
  count?: number;
  orientation?: ImageOrientation;
  color?: ImageColor;
}

export interface ImageCandidate {
  id: string;
  description: string | null;
  width: number;
  height: number;
  color: string | null;
  urls: {
    raw: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
  };
  photographer: {
    name: string;
    profileUrl: string;
  };
  unsplashLink: string;
  attribution: {
    text: string;
    html: string;
  };
  /** Ready-to-paste markdown for previewing this candidate inline in chat. */
  previewMarkdown: string;
}

const APP_NAME = "unsplash-image-finder-mcp";

function describeUnsplashError(status: number, errors: string[] | undefined): string {
  const detail = errors?.join("; ") ?? "不明なエラー";
  if (status === 401) {
    return `UnsplashにAccess Keyを拒否されました（401: ${detail}）。拡張機能の設定でキーを確認してください。`;
  }
  if (status === 403) {
    return `Unsplashのレート制限を超過しました（403: ${detail}）。デモアプリは1時間あたり50リクエストまでです。制限のリセットを待つか、Production accessを申請してください。`;
  }
  return `Unsplash APIエラー（${status}）: ${detail}`;
}

function buildAttribution(photographerName: string, photographerProfileUrl: string) {
  const photographerLink = `${photographerProfileUrl}?utm_source=${APP_NAME}&utm_medium=referral`;
  const unsplashLink = `https://unsplash.com/?utm_source=${APP_NAME}&utm_medium=referral`;
  return {
    text: `Photo by ${photographerName} on Unsplash (${photographerLink})`,
    html: `Photo by <a href="${photographerLink}">${photographerName}</a> on <a href="${unsplashLink}">Unsplash</a>`,
  };
}

export class UnsplashClient {
  private readonly api: ReturnType<typeof createApi>;

  constructor(accessKey: string) {
    this.api = createApi({ accessKey, fetch });
  }

  async searchImages(params: SearchImagesParams): Promise<ImageCandidate[]> {
    const perPage = Math.min(Math.max(params.count ?? 6, 1), 30);

    const { data, error, response } = await this.api.GET("/search/photos", {
      params: {
        query: {
          query: params.query,
          per_page: perPage,
          orientation: params.orientation,
          color: params.color,
        },
      },
    });

    if (error) {
      throw new Error(describeUnsplashError(response.status, error.errors));
    }

    return data.results.map((photo) => {
      const altDescription = (photo as { alt_description?: string | null }).alt_description ?? null;
      const description = photo.description ?? altDescription;

      const title = (altDescription ?? `${params.query}の画像`).replace(/[[\]]/g, "");
      const caption =
        description && description !== altDescription ? description.replace(/[[\]]/g, "") : null;
      const linkText = caption ? `${title} - ${caption}` : title;

      return {
        id: photo.id,
        description,
        width: photo.width,
        height: photo.height,
        color: photo.color,
        urls: {
          raw: photo.urls.raw,
          full: photo.urls.full,
          regular: photo.urls.regular,
          small: photo.urls.small,
          thumb: photo.urls.thumb,
        },
        photographer: {
          name: photo.user.name,
          profileUrl: photo.user.links.html,
        },
        unsplashLink: photo.links.html,
        attribution: buildAttribution(photo.user.name, photo.user.links.html),
        previewMarkdown: `- [${linkText}](${photo.urls.regular}) — Photo by ${photo.user.name} on Unsplash`,
      };
    });
  }

  async trackDownload(photoId: string): Promise<void> {
    const { error, response } = await this.api.GET("/photos/{id}/download", {
      params: { path: { id: photoId } },
    });

    if (error) {
      throw new Error(describeUnsplashError(response.status, error.errors));
    }
  }
}
