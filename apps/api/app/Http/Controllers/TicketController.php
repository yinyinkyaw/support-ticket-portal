<?php

namespace App\Http\Controllers;

use App\Enums\PriorityEnum;
use App\Http\Requests\FilterTicketRequest;
use App\Http\Requests\StoreTicketCommentRequest;
use App\Http\Requests\StoreTicketRequest;
use App\Http\Requests\UpdateTicketRequest;
use App\Http\Resources\TicketResource;
use App\Models\Ticket;
use App\Models\User;
use Dedoc\Scramble\Attributes\PathParameter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class TicketController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(FilterTicketRequest $request)
    {
        $user = $request->user();

        $validated = $request->validated();

        $query = Ticket::query()
            ->with('organisation:id,name')
            ->orderByDesc('created_at');

        if ($user->isClient()) {
            $query->where('organisation_id', $user->organisation_id);
        }

        if ($search = $validated['search'] ?? null) {
            $term = '%'.mb_strtolower($search).'%';

            $query->where(function ($query) use ($term) {
                $query
                    ->whereRaw('LOWER(id) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(title) LIKE ?', [$term]);
            });
        }

        $query
            ->when($validated['organisation_id'] ?? null, fn ($q, $id) => $q->where('organisation_id', $id))
            ->when($validated['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
            ->when($validated['priority'] ?? null, fn ($q, $priority) => $q->where('priority', $priority));

        return TicketResource::collection($query->cursorPaginate());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTicketRequest $request)
    {
        $validated = $request->validated();
        $user = $request->user();

        $ticket = Ticket::create([
            'title' => $validated['title'],
            'organisation_id' => $user->organisation_id,
            'priority' => PriorityEnum::Normal,
        ]);

        return new TicketResource($ticket);
    }

    /**
     * Display the specified resource.
     */
    #[PathParameter('ticket', type: 'string', description: 'The ticket ID', infer: false)]
    public function show(Request $request, Ticket $ticket)
    {
        Gate::authorize('update', $ticket);

        $user = $request->user();

        $ticket->load('organisation');
        $this->loadCommentsForUser($ticket, $user);

        return new TicketResource($ticket);
    }

    /**
     * Update the specified resource in storage.
     */
    #[PathParameter('ticket', type: 'string', description: 'The ticket ID', infer: false)]
    public function update(UpdateTicketRequest $request, Ticket $ticket)
    {
        $ticket->update($request->validated());

        $user = $request->user();

        $ticket->load('organisation')->refresh();
        $this->loadCommentsForUser($ticket, $user);

        return new TicketResource($ticket);
    }

    #[PathParameter('ticket', type: 'string', description: 'The ticket ID', infer: false)]
    public function addComment(StoreTicketCommentRequest $request, Ticket $ticket)
    {
        $user = $request->user();
        $validated = $request->validated();

        $ticket->comments()->create([
            'text' => $validated['comment'],
            'user_id' => $user->id,
            'visibility' => $validated['visibility'] ?? true,
        ]);

        $ticket->load('organisation');
        $this->loadCommentsForUser($ticket, $user);

        return new TicketResource($ticket);
    }

    private function loadCommentsForUser(Ticket $ticket, User $user): void
    {
        $commentsQuery = fn ($query) => $query->with('user')->orderBy('created_at');

        if ($user->isClient()) {
            $ticket->load([
                'comments' => fn ($query) => $commentsQuery($query)->public(),
            ]);

            return;
        }

        $ticket->load([
            'comments' => $commentsQuery,
        ]);
    }
}
