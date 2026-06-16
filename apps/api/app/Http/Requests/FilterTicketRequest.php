<?php

namespace App\Http\Requests;

use App\Enums\PriorityEnum;
use App\Enums\StatusEnum;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class FilterTicketRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $baseRules = [
            'search' => ['sometimes', 'string'],
        ];

        $user = $this->user();

        if ($user->isAgent()) {
            return [
                ...$baseRules,
                'organisation_id' => ['sometimes', 'integer', 'exists:organisations,id'],
                'status' => ['sometimes', Rule::enum(StatusEnum::class)],
                'priority' => ['sometimes', Rule::enum(PriorityEnum::class)],
            ];
        }

        return $baseRules;
    }
}
