// Global type declarations
declare global {
  interface Window {
    GPU?: any;
    navigator: {
      gpu?: {
        requestAdapter(options?: any): Promise<any>;
      };
    };
  }
}

// WebGPU type stubs
interface GPUDevice {}
interface GPUCanvasContext {}
interface GPUAdapter {}

export {};