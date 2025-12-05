import { Profile } from '@application/entities/Profile';
import { GetCommand, PutCommand, PutCommandInput, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { dynamoClient } from '@infra/clients/dynamoClient';
import { Injectable } from '@kernel/decorators/Injectable';
import { AppConfig } from '@shared/config/AppConfig';
import { ProfileItem } from '../items/ProfileItem';

@Injectable()
export class ProfileRepository {
	constructor(private readonly config: AppConfig) { }

	async findByAccountId(accountId: string): Promise<Profile | null> {
		const command = new GetCommand({
			TableName: this.config.database.dynamodb.mainTable,
			Key: {
				PK: ProfileItem.getPK(accountId),
				SK: ProfileItem.getSK(accountId),
			},
		});

		const { Item: profileItem } = await dynamoClient.send(command);

		if (!profileItem) {
			return null;
		}

		return ProfileItem.toEntity(profileItem as ProfileItem.ItemType);
	}

	async save(profile: Profile) {
		const profileItem = ProfileItem.fromEntity(profile).toItem();

		const updateExpressionParts: string[] = [
			'#name = :name',
			'#birthDate = :birthDate',
			'#gender = :gender',
			'#height = :height',
			'#weight = :weight',
		];

		const expressionAttributeNames: Record<string, string> = {
			'#name': 'name',
			'#birthDate': 'birthDate',
			'#gender': 'gender',
			'#height': 'height',
			'#weight': 'weight',
		};

		const expressionAttributeValues: Record<string, any> = {
			':name': profileItem.name,
			':birthDate': profileItem.birthDate,
			':gender': profileItem.gender,
			':height': profileItem.height,
			':weight': profileItem.weight,
		};

		if (profileItem.photoURL !== undefined) {
			updateExpressionParts.push('#photoURL = :photoURL');
			expressionAttributeNames['#photoURL'] = 'photoURL';
			expressionAttributeValues[':photoURL'] = profileItem.photoURL;
		}

		const command = new UpdateCommand({
			TableName: this.config.database.dynamodb.mainTable,
			Key: {
				PK: profileItem.PK,
				SK: profileItem.SK,
			},
			UpdateExpression: `SET ${updateExpressionParts.join(', ')}`,
			ExpressionAttributeNames: expressionAttributeNames,
			ExpressionAttributeValues: expressionAttributeValues,
			ReturnValues: 'NONE',
		});

		await dynamoClient.send(command);
	}

	getPutCommandInput(profile: Profile): PutCommandInput {
		const profileItem = ProfileItem.fromEntity(profile);

		return {
			TableName: this.config.database.dynamodb.mainTable,
			Item: profileItem.toItem(),
		};
	}

	async create(profile: Profile): Promise<void> {
		await dynamoClient.send(
			new PutCommand(this.getPutCommandInput(profile)),
		);
	}
}
