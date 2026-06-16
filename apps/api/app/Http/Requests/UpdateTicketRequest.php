<?php

namespace App\Http\Requests;

use App\Enums\PriorityEnum;
use App\Enums\StatusEnum;
use App\Enums\UserRoleEnum;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTicketRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('ticket'));
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $user = $this->user();

        if ($user->isClient()) {
            return [
                'title' => ['required', 'string'],
                'status' => ['prohibited'],
                'priority' => ['prohibited'],
                'assignee_id' => ['prohibited'],
            ];
        }

        if ($user->can('update-ticket-controls')) {
            return [
                'title' => ['prohibited'],
                'status' => ['sometimes', Rule::enum(StatusEnum::class)],
                'priority' => ['sometimes', Rule::enum(PriorityEnum::class)],
                'assignee_id' => ['sometimes', Rule::exists('users', 'id')->where('role', UserRoleEnum::Agent->value)],
            ];
        }

        return [];
    }
}
