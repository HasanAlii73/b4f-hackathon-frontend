<<<<<<< HEAD
import { AxiosError, AxiosHeaders, type AxiosRequestConfig, type AxiosResponse } from 'axios'
=======
import {
  AxiosError,
  AxiosHeaders,
  type AxiosRequestConfig,
  type AxiosResponse,
} from 'axios'
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
import { afterEach, describe, expect, it, vi } from 'vitest'
import { http, postIdempotent, setUnauthorizedHandler } from './http'

const originalAdapter = http.defaults.adapter

describe('postIdempotent', () => {
  afterEach(() => {
    http.defaults.adapter = originalAdapter
    setUnauthorizedHandler(null)
    vi.restoreAllMocks()
  })

  it('retries a 408 with the same idempotency key', async () => {
    const configs: AxiosRequestConfig[] = []
    let attempts = 0
    vi.spyOn(http, 'post').mockImplementation(async (_url, _payload, config) => {
      configs.push(config ?? {})
      attempts += 1
      if (attempts === 1) {
        throw Object.assign(new AxiosError('Request timed out'), {
          response: { status: 408 },
        })
      }
      return { data: { id: 'load-1' } } as AxiosResponse<{ id: string }>
    })

    await expect(postIdempotent('/loads', { productType: 'Tomatoes' })).resolves.toEqual({
      id: 'load-1',
    })
    expect(configs).toHaveLength(2)
    expect(configs[0].headers?.['Idempotency-Key']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    )
    expect(configs[1].headers?.['Idempotency-Key']).toBe(configs[0].headers?.['Idempotency-Key'])
  })

  it('retries a network failure once but does not retry other HTTP errors', async () => {
    const configs: AxiosRequestConfig[] = []
    let attempts = 0
    const post = vi.spyOn(http, 'post').mockImplementation(async (_url, _payload, config) => {
      configs.push(config ?? {})
      attempts += 1
      if (attempts === 1) throw new AxiosError('Network error', 'ERR_NETWORK')
      return { data: { id: 'request-1' } } as AxiosResponse<{ id: string }>
    })

    await postIdempotent('/requests', { loadId: 'load-1', tripId: 'trip-1' })
    expect(configs).toHaveLength(2)
    expect(configs[1].headers?.['Idempotency-Key']).toBe(configs[0].headers?.['Idempotency-Key'])

    await postIdempotent('/requests', { loadId: 'load-2', tripId: 'trip-2' })
    expect(configs).toHaveLength(3)
    expect(configs[2].headers?.['Idempotency-Key']).not.toBe(
      configs[0].headers?.['Idempotency-Key'],
    )

    const failure = Object.assign(new AxiosError('Server error'), {
      response: { status: 500 },
    })
    post.mockClear()
    post.mockRejectedValueOnce(failure)
    await expect(postIdempotent('/requests', { loadId: 'load-2', tripId: 'trip-2' })).rejects.toBe(
      failure,
    )
    expect(post).toHaveBeenCalledTimes(1)
  })
})

describe('HTTP auth handling', () => {
  afterEach(() => {
    http.defaults.adapter = originalAdapter
    setUnauthorizedHandler(null)
  })

  it('ends the session when the API reports a disabled account', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    http.defaults.adapter = async (config) => {
      const response: AxiosResponse = {
        data: { code: 'ACCOUNT_DISABLED' },
        status: 403,
        statusText: 'Forbidden',
        headers: new AxiosHeaders(),
        config,
      }
      throw new AxiosError('Forbidden', 'ERR_BAD_REQUEST', config, undefined, response)
    }

    await expect(http.get('/auth/me')).rejects.toMatchObject({ response: { status: 403 } })
    expect(handler).toHaveBeenCalledWith('account-disabled')
  })
})
