<?php

namespace App\Http\Controllers\Api;

use Dedoc\Scramble\Attributes\Endpoint;
use Dedoc\Scramble\Attributes\Response;

class HealthController
{
    /**
     * @return array{status: string, service: string}
     */
    #[Endpoint(
        operationId: 'getApiHealth',
        title: 'API health check',
        description: 'Returns the current health status of the Support Ticket API.'
    )]
    #[Response(
        status: 200,
        description: 'The API is healthy.',
        type: 'array{status: string, service: string}',
        examples: [
            'status' => 'ok',
            'service' => 'support-ticket-api',
        ]
    )]
    public function __invoke(): array
    {
        return [
            'status' => 'ok',
            'service' => 'support-ticket-api',
        ];
    }
}
