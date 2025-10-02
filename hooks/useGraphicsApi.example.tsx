/**
 * Example usage of useGraphicsApi hook
 * This file demonstrates how to use the graphics API hook in a React component
 */

import React from 'react';
import { useGraphicsApi } from './useGraphicsApi';

export function GraphicsApiExample() {
  const { api, setApi, env, error, isLoading } = useGraphicsApi();

  if (isLoading) {
    return <div>Initializing graphics API...</div>;
  }

  if (error) {
    return <div className="text-red-500">Error: {error}</div>;
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Graphics API Status</h2>

      {/* API Selector */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Graphics API:
        </label>
        <select
          value={api}
          onChange={(e) => setApi(e.target.value as any)}
          className="border rounded px-3 py-1"
        >
          <option value="webgpu">WebGPU (Experimental)</option>
          <option value="webgl2">WebGL2</option>
        </select>
      </div>

      {/* Environment Information */}
      {env && (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Environment Information</h3>

          <div className="bg-gray-100 p-3 rounded">
            <div className="font-mono text-sm">
              {[
                env.api.toUpperCase(),
                env.adapterName,
                env.backend,
                env.browser,
                env.os
              ].filter(Boolean).join(' · ')}
            </div>
          </div>

          {/* WebGPU Details */}
          {env.wgpu && (
            <details className="mt-2">
              <summary className="cursor-pointer font-medium">
                WebGPU Features & Limits
              </summary>
              <div className="mt-2 space-y-1 text-sm">
                <div>
                  <strong>Features:</strong> {env.wgpu.features?.join(', ') || 'None'}
                </div>
                <div>
                  <strong>Limits:</strong>
                  <ul className="ml-4 list-disc">
                    {Object.entries(env.wgpu.limits || {}).slice(0, 8).map(([key, value]) => (
                      <li key={key}>
                        {key}: {value}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </details>
          )}

          {/* WebGL2 Details */}
          {env.gl && (
            <details className="mt-2">
              <summary className="cursor-pointer font-medium">
                WebGL2 Extensions
              </summary>
              <div className="mt-2 text-sm">
                <div>
                  <strong>Extensions:</strong> {env.gl.extensions?.slice(0, 20).join(', ')}
                  {(env.gl.extensions?.length || 0) > 20 && '...'}
                </div>
              </div>
            </details>
          )}
        </div>
      )}
    </div>
  );
}