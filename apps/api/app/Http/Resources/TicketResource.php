<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'status' => $this->status,
            'priority' => $this->priority,
            'sla_hours' => $this->slaHours(),
            'sla_status' => $this->slaStatus(),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'assignee' => new UserResource($this->assignee_id),
            'organisation' => new OrganisationResource($this->whenLoaded('organisation')),
            'comments' => CommentResource::collection($this->whenLoaded('comments')),
        ];
    }
}
